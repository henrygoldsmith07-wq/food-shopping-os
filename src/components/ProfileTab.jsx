import { useEffect, useRef, useState } from 'react';
import {
  Activity, Banknote, Bell, Dumbbell, Flame, HeartPulse, NotebookPen,
  Settings2, SlidersHorizontal, Sparkles, Target, Trophy, Users,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { Glyph } from './icons.jsx';
import { formatAmount } from '../data/nutrients.js';
import { nutrientRows, snackSummary, timingInsight } from '../lib/nutrition.js';
import { YOUTH_COPY } from '../lib/youth.js';
import { badgeProgress, cuisineSplit, spendByMonth, weekDates } from '../lib/kitchen.js';
import { byId } from '../data/recipes.js';
import { gbp } from '../lib/utils.js';
import NutritionPanel from './NutritionPanel.jsx';
import GoalsPanel from './GoalsPanel.jsx';
import FamilyPanel from './FamilyPanel.jsx';
import QuestsPanel from './QuestsPanel.jsx';
import HealthPanel from './HealthPanel.jsx';
import ExercisePanel from './ExercisePanel.jsx';
import RemindersPanel from './RemindersPanel.jsx';
import PreferencesPanel from './PreferencesPanel.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import YouthNotice from './YouthNotice.jsx';
import { Section, Card, Ring, Pill, Meter, Bars } from './ui.jsx';
import { NumberField } from './FoodDetail.jsx';

/**
 * The You sheet is one layer: a hub and the panel it opens share the same
 * sheet, swapping content instead of stacking a second dialog on top (rule 3
 * of docs/DESIGN.md). The title is what the sheet's header shows.
 */
export const PROFILE_VIEWS = {
  settings: 'Settings',
  nutrition: 'Nutrition today',
  goals: 'Goals & targets',
  family: 'Family',
  progress: 'Progress',
  health: 'Health',
  preferences: 'Preferences',
  reminders: 'Reminders',
  exercise: 'Exercise',
};

const PANELS = {
  settings: () => <SettingsPanel />,
  nutrition: NutritionPanel,
  goals: GoalsPanel,
  family: FamilyPanel,
  progress: QuestsPanel,
  health: HealthPanel,
  preferences: PreferencesPanel,
  reminders: RemindersPanel,
  exercise: ExercisePanel,
};

export default function ProfileTab({ openGuidance, onNotice, view = null, setView = () => {} }) {
  const app = useApp();
  const [budget, setBudget] = useState(app.weeklyBudget || '');
  const opener = useRef(null);
  const openView = (id) => {
    opener.current = document.activeElement;
    setView(id);
  };
  // One layer: opening a panel moves focus into it (the sheet's Close control,
  // as the old stacked sheet did) and returning to the hub puts focus back on
  // the card that opened it.
  useEffect(() => {
    if (!view) return undefined;
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])');
    dialog?.querySelector('[aria-label="Close"]')?.focus?.();
    return () => {
      // The hub unmounted while the panel was open, so the opener element is
      // gone; find the card again by its view id.
      const target = opener.current?.isConnected ? opener.current : document.querySelector(`[data-profile-card="${view}"]`);
      opener.current = null;
      target?.focus?.();
    };
  }, [view]);
  const snacks = snackSummary(app.entries);
  const timing = timingInsight(app.entries);
  const highlights = nutrientRows(app.totals, app.targets)
    .filter((r) => ['fibre', 'sugar', 'sodium', 'vitC', 'iron', 'calcium'].includes(r.key));
  const week = weekDates(app.day).map((date) => ({
    label: new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 3),
    value: app.kcalFor(date),
  }));
  const loggedThisWeek = week.some((d) => d.value > 0);
  const spend = spendByMonth(app.shops, 6, app.day);
  const hasSpend = spend.some((m) => m.spend > 0);
  // The book is already here (badges render from it); the lookup stays at the
  // call site so cuisineSplit never imports the reference data itself.
  const cuisines = cuisineSplit(app.cooked, { recipesById: (id) => byId(id) || null });
  const badges = badgeProgress(app.stats);
  const macros = [
    { key: 'protein', label: 'Protein', now: app.proteinToday, goal: app.proteinGoal, color: 'var(--series-1)' },
    { key: 'carbs', label: 'Carbs', now: app.carbsToday, goal: app.carbsGoal, color: 'var(--series-3)' },
    { key: 'fat', label: 'Fat', now: app.fatToday, goal: app.fatGoal, color: 'var(--series-2)' },
  ];
  const saveBudget = () => { app.set({ weeklyBudget: Math.max(0, Number(budget) || 0) }); onNotice?.('Budget saved'); };
  const Panel = view ? PANELS[view] : null;
  if (Panel) {
    return (
      <div className="pb-6 space-y-6">
        <Panel />
      </div>
    );
  }
  return (
    <div className="pb-6 space-y-6">
<div className="hero-gradient px-5 pt-2 pb-2">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-extrabold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }} aria-hidden="true">
            {app.name[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1">
            <h3 className="text-[1.375rem] font-extrabold tracking-tight">{app.name}</h3>
            {app.hasTool?.('gamification') ? (
            <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Level {app.level.level} · {app.level.title} · {app.xp.toLocaleString()} XP
            </p>
            ) : (
            <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Tell Forq what you are eating; it works out what to buy; it helps you waste less.
            </p>
            )}
            {app.hasTool?.('gamification') && <div className="mt-1.5"><Meter value={app.level.into} max={app.level.into + app.level.need} height={5} label={`Level ${app.level.level} progress`} /></div>}
          </div>
        </div>
        {/* Receipt-ticket rows (docs/DESIGN.md): the household totals
            worked out line by line, not three boxed KPI cards. */}
        <Card className="mt-4 !p-3">
          <div className="space-y-1.5">
            {[
              [Flame, app.streak, 'Day cook streak'],
              [NotebookPen, app.stats.loggedDays, 'Days logged'],
              [Banknote, app.stats.budgetWeeks, 'Weeks on budget'],
            ].map(([Icon, v, label]) => (
              <p key={label} className="ticket-row text-[0.9375rem] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Icon size={15} style={{ color: 'var(--muted)' }} aria-hidden="true" /> {label}
                </span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value font-extrabold">{v}</span>
              </p>
            ))}
          </div>
        </Card>
      </div>
      <YouthNotice />
<Section title="Goals & targets" className="">
        <Card onClick={() => openView('goals')} data-profile-card="goals">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold text-[0.9375rem] truncate">{app.goalSummary}</p>
              <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {app.targets.kcal.toLocaleString()} kcal · {app.targets.protein}g P · {app.targets.carbs}g C · {app.targets.fat}g F
                {app.targetMode === 'custom' && ' · custom'}
              </p>
            </div>
            <Target size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
          </div>
          {/* A week measured against a weekly allowance is the compensation
              loop; under 18 the card says what the app does instead. */}
          <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--line)' }}>
            {app.youth.weeklyCompensation ? (
              <>
                <div className="flex justify-between text-[0.75rem] font-bold mb-1">
                  <span>This week</span>
                  <span style={{ color: 'var(--muted)' }}>
                    {app.week.eaten.toLocaleString()} / {app.weeklyKcalTarget.toLocaleString()} kcal
                  </span>
                </div>
                <Meter value={app.week.eaten} max={app.weeklyKcalTarget} color={app.week.onTrack ? 'var(--accent)' : 'var(--warn)'} height={5} label="Calories this week against weekly target" />
              </>
            ) : (
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {YOUTH_COPY.weekly}
              </p>
            )}
          </div>
        </Card>
      </Section>
<Section title="Household" className="" hidden={!app.moduleOn('household')}>
        <Card onClick={() => openView('family')} data-profile-card="family">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold text-[0.9375rem] truncate">
                {app.members.length
                  ? `${app.members.length} ${app.members.length === 1 ? 'person' : 'people'} · ${app.portions} portions a meal`
                  : app.portions > 1 ? `Cooking for ${app.portions}` : 'Just you'}
              </p>
              <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {app.planDiets.length
                  ? `Plans follow ${app.planDiets.join(', ')}`
                  : 'Profiles, permissions, shared lists and chores'}
              </p>
            </div>
            <Users size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
          </div>
        </Card>
      </Section>
<Section title="Guidance & you" className="">
        <div className="grid gap-2.5">
          <Card onClick={openGuidance}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-extrabold text-[0.9375rem]">Guidance</p>
                <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  One next step, with trends, reports and tools behind it
                </p>
              </div>
              <Sparkles size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
            </div>
          </Card>
          <Card onClick={() => openView('preferences')} data-profile-card="preferences">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-extrabold text-[0.9375rem]">Preferences</p>
                <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {app.prefsSummary}
                </p>
              </div>
              <SlidersHorizontal size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
            </div>
          </Card>
        </div>
      </Section>
<Section title="Health & training" className="" hidden={!app.moduleOn('health')}>
        {/* The Health card renders when either (a) one of the health tools is
            switched on, or (b) the nutrition module is active. (b) matters: the
            nutrition breakdown lives inside this card, so with every health tool
            off the section rendered its heading and nothing else — a visible
            section with no way in, and the nutrition breakdown unreachable. */}
        {(app.hasTool?.('health-vault') || app.hasTool?.('exercise') || app.hasTool?.('fasting') || app.hasTool?.('bloods') || app.hasTool?.('cycle') || app.moduleOn('nutrition')) ? (
        <div className="grid gap-2.5">
          <Card onClick={() => openView('health')} data-profile-card="health">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-extrabold text-[0.9375rem]">Health</p>
                <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {app.body_.readings.weight
                    ? `${app.body_.readings.weight.value} kg${app.body_.bmi ? ` · BMI ${app.body_.bmi.value}` : ''}`
                    : `Weight, vitals, sleep${app.trackCycle ? ', cycle' : ''}`}
                </p>
              </div>
              <HeartPulse size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
            </div>
          </Card>
          <Card onClick={() => openView('exercise')} data-profile-card="exercise">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-extrabold text-[0.9375rem]">Exercise</p>
                <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {app.training.sessions
                    ? `${app.training.sessions} session${app.training.sessions === 1 ? '' : 's'} · ${app.training.minutes} min`
                    : 'Log a workout or import one'}
                </p>
              </div>
              <Dumbbell size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
            </div>
          </Card>
        </div>
        ) : (
        <Card>
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Health, exercise, fasting and cycle tracking are optional tools — add them under Guidance → Tools → Add tools. Nothing here is required for the plan → shop → waste loop.
          </p>
        </Card>
        )}
      </Section>
<Section title="Reminders" className="" hidden={!app.moduleOn('reminders')}>
        <Card onClick={() => openView('reminders')} data-profile-card="reminders">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold text-[0.9375rem]">Reminders</p>
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {app.reminders.length
                  ? `${app.reminders.filter((r) => r.on).length} on, of ${app.reminders.length}`
                  : 'Meals, water, supplements, shopping, weigh-ins'}
              </p>
            </div>
            {app.remindersDue.length > 0 && <Pill tone="accent">{app.remindersDue.length} due</Pill>}
            <Bell size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
          </div>
        </Card>
      </Section>
<Section title="Nutrition today" className="" hidden={!app.moduleOn('nutrition')}>
        <Card>
          <div className="flex items-center gap-5">
            <Ring value={app.kcalToday} max={app.kcalGoal} size={92} stroke={9} color="var(--series-2)"
              label={app.kcalToday.toLocaleString()} sub={`of ${app.kcalGoal.toLocaleString()} kcal`} name="Calories today against goal" />
            <div className="flex-1 space-y-2.5">
              {macros.map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-[0.75rem] font-bold mb-1">
                    <span>{m.label}</span>
                    <span style={{ color: 'var(--muted)' }}>
                      {formatAmount(m.key, m.now)} / {formatAmount(m.key, m.goal)}
                    </span>
                  </div>
                  <Meter value={m.now} max={m.goal} color={m.color} height={5} label={`${m.label} today against goal`} />
                </div>
              ))}
            </div>
          </div>
          {app.entries.length > 0 ? (
            <div className="mt-4 pt-3 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--line)' }}>
              {highlights.map((row) => (
                <Pill key={row.key} tone={row.tone === 'faint' ? 'muted' : row.tone}>
                  {row.label} {formatAmount(row.key, row.value)}
                </Pill>
              ))}
              <Pill tone={snacks.count > 3 ? 'warn' : 'muted'}>{snacks.count} snacks</Pill>
              {timing && <Pill tone="muted">{timing.first}–{timing.last}</Pill>}
            </div>
          ) : (
            <p className="mt-3 pt-3 border-t text-[0.8125rem] font-semibold" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
              Nothing logged today yet.
            </p>
          )}
          <button
            onClick={() => openView('nutrition')} data-profile-card="nutrition"
            className="press mt-3 w-full rounded-xl border py-2.5 text-[0.8125rem] font-extrabold"
            style={{ borderColor: 'var(--line)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Activity size={14} /> Vitamins, minerals & the rest
            </span>
          </button>
        </Card>
      </Section>
<Section title="This week" className="">
        <Card>
          <p className="text-[0.75rem] font-bold mb-3" style={{ color: 'var(--faint)' }}>Calories per day</p>
          {loggedThisWeek ? (
            <>
              <Bars data={week} color="var(--series-2)" format={(v) => v.toLocaleString()} />
              <p className="mt-3 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                Averaging {Math.round(week.reduce((s, d) => s + d.value, 0) / week.filter((d) => d.value).length).toLocaleString()} kcal
                on the {week.filter((d) => d.value).length} day{week.filter((d) => d.value).length === 1 ? '' : 's'} you logged.
              </p>
            </>
          ) : (
            <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Log a day of food and it appears here.
            </p>
          )}
        </Card>
      </Section>
<Section title="Spending" className="" hidden={!app.moduleOn('waste')}>
        <Card className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <NumberField label="Weekly budget" value={budget} onChange={setBudget} prefix="£" step={5} />
            </div>
            <button
              onClick={saveBudget}
              className="press rounded-xl px-4 py-3 text-[0.8125rem] font-extrabold"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              Save
            </button>
          </div>
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {gbp(app.spentThisWeek, { always: true })} recorded this week across {app.shops.length} shop{app.shops.length === 1 ? '' : 's'}.
          </p>
        </Card>
        {hasSpend && (
          <Card className="mt-3">
            <p className="text-[0.75rem] font-bold mb-3" style={{ color: 'var(--faint)' }}>Monthly grocery spend</p>
            <Bars data={spend.map((m) => ({ label: m.label, value: m.spend }))} color="var(--series-1)" format={(v) => `£${Math.round(v)}`} />
          </Card>
        )}
      </Section>
{cuisines.length > 0 && (
        <Section title="What you cook" className="" hidden={!app.moduleOn('recipes')}>
          <Card>
            <div className="space-y-2.5">
              {cuisines.map((c, i) => (
                <div key={c.name}>
                  <div className="flex justify-between text-[0.8125rem] font-bold mb-1">
                    <span>{c.name}</span>
                    <span style={{ color: 'var(--muted)' }}>{c.count} · {c.pct}%</span>
                  </div>
                  <Meter value={c.pct} max={cuisines[0].pct} color={i === 0 ? 'var(--series-1)' : 'color-mix(in srgb, var(--series-1) 45%, var(--card-2))'} height={5} label={`${c.name} share of what you cook`} />
                </div>
              ))}
            </div>
          </Card>
        </Section>
      )}
<Section title="Achievements" className="" hidden={!app.moduleOn('progress') || !app.hasTool?.('gamification')}>
        <Card onClick={() => openView('progress')} data-profile-card="progress">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold text-[0.9375rem] truncate">
                Level {app.level.level} · {app.level.title}
              </p>
              <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {app.xp.toLocaleString()} XP · {badges.filter((b) => b.earned).length} of {badges.length} badges ·
                {' '}{app.game.daily.filter((g) => g.done).length}/{app.game.daily.length} goals today
              </p>
            </div>
            <Trophy size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
          </div>
          <div className="mt-3"><Meter value={app.level.into} max={app.level.into + app.level.need} label={`Level ${app.level.level} progress`} /></div>
        </Card>
        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {badges.filter((b) => b.earned).slice(0, 4).map((b) => (
            <Card key={b.id} className="!p-3 text-center">
              <Glyph e={b.emoji} size={20} style={{ color: 'var(--ink)' }} />
              <p className="mt-1 text-[0.75rem] font-bold leading-tight">{b.name}</p>
            </Card>
          ))}
          {badges.filter((b) => b.earned).length === 0 && (
            <p className="col-span-4 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              No badges yet — every one is earned from what you actually do.
            </p>
          )}
        </div>
      </Section>
<Section title="Settings" className="">
        <Card onClick={() => openView('settings')} label="Settings" data-profile-card="settings">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold text-[0.9375rem]">Settings</p>
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                Appearance, cloud sync, data &amp; privacy
              </p>
            </div>
            <Settings2 size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
          </div>
        </Card>
      </Section>
    </div>
  );
}
