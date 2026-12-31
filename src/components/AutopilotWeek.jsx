import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Lock, RefreshCw, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { byId } from '../data/recipes.js';
import {
  autopilotWeekFacts,
  autopilotWeekProposal,
  autopilotWeekSummary,
  applyProposalSwaps,
  regenerateProposalMeal,
  resizeAutopilotProposal,
} from '../lib/autopilot-week.js';
import { PLANNING_STRATEGIES, strategyComparison, strategyFor } from '../lib/planning-strategies.js';
import { formatCookTime, gbp } from '../lib/utils.js';
import { Card, FoodArt, Pill, Stepper } from './ui.jsx';

/** Stable empty swap map, so the proposal memo is not invalidated every render. */
const NO_SWAPS = Object.freeze({});

const dayShort = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });

/**
 * Autopilot Week — "Your week is ready".
 *
 * One screen that proposes the whole week with zero configuration and lets
 * the household steer it before anything is written: regenerate one meal,
 * lock one, mark a day as eating out, change people. Accepting writes through
 * the normal plan path (`applyPlanEntries`) so the plan, the list and the
 * loop see exactly the same week a hand-built plan would.
 */
export default function AutopilotWeek({ onAccept, onOpenRecipe }) {
  const app = useApp();
  const [seed, setSeed] = useState(1);
  const [accepted, setAccepted] = useState(false);
  const [acceptedMealCount, setAcceptedMealCount] = useState(0);
  const [eatingOut, setEatingOut] = useState(() => new Set());
  const [peopleOverride, setPeopleOverride] = useState(null);
  // Per-day dinner swaps, kept as data keyed to the week they were made on.
  // A snapshot proposal would be thrown away every time app state changes
  // (locking a meal does exactly that), silently undoing the swaps.
  const [swapState, setSwapState] = useState({ key: '', dinners: NO_SWAPS, count: 0 });
  // One strategy at a time — words the household means, knobs the one
  // generator already has (lib/planning-strategies.js).
  const [strategyId, setStrategyId] = useState('usual');
  const [status, setStatus] = useState('');
  const [adjustOpen, setAdjustOpen] = useState(false);

  // Locks live in real state (lockedMeals), so they survive regeneration,
  // week recovery and a reload — a session-local set would lose them the
  // moment the proposal rebuilt.
  const lockedDates = useMemo(() => {
    const dates = new Set();
    for (const key of Object.keys(app.lockedMeals || {})) {
      dates.add(key.split('|')[0]);
    }
    return dates;
  }, [app.lockedMeals]);

  const strategy = strategyFor(strategyId);
  const base = useMemo(
    () => autopilotWeekProposal(app, { seed, emphasis: strategy.emphasis }),
    [app, seed, strategy],
  );
  // The trade-off, measured: what this strategy's week gains and gives up
  // against the usual week, in sentences built from the same proposal
  // numbers the list is built from.
  const comparison = useMemo(
    () => (strategy.emphasis === null ? null : strategyComparison(app, { seed, strategyId })),
    [app, seed, strategyId, strategy],
  );
  const swapKey = `${seed}|${strategyId}`;
  const current = swapState.key === swapKey ? swapState : { dinners: NO_SWAPS, count: 0 };
  const swaps = current.dinners;
  const proposal = useMemo(() => {
    // People changed: rescale the same week rather than rerolling it — the
    // meals stay, only quantities follow.
    if (Object.keys(swaps).length) return applyProposalSwaps(app, base, swaps, peopleOverride || base.form.people);
    return peopleOverride ? resizeAutopilotProposal(app, base, peopleOverride) : base;
  }, [app, base, peopleOverride, swaps]);

  const summary = autopilotWeekSummary(proposal);
  const facts = autopilotWeekFacts(proposal);
  const factLines = new Set(facts.map((fact) => `${fact.prefix || ''}${fact.value} ${fact.label}`));
  const notes = summary.filter((line) => !factLines.has(line));
  const dates = proposal.model.planDates;

  const regenerateMeal = (date) => {
    if (lockedDates.has(date)) return;
    const next = regenerateProposalMeal(app, proposal, date, {
      seed: seed + current.count + 1,
      exclude: [...lockedDates].map((d) => proposal.plan?.[d]?.dinner).filter(Boolean),
    });
    if (!next) {
      setStatus('No alternative dinner found for that day — try "Not this week" instead.');
      return;
    }
    setSwapState({ key: swapKey, dinners: { ...swaps, [date]: next.plan[date].dinner }, count: current.count + 1 });
    setStatus(`${dayShort(date)} swapped to ${next.plan[date].dinner ? byId(next.plan[date].dinner)?.name : 'a new meal'}.`);
  };

  const toggleLock = (date) => {
    // The real lock command: persisted, ledgered, and honoured by every
    // regeneration and recovery path.
    app.toggleMealLock?.(date, 'dinner', proposal.plan?.[date]?.dinner);
    setStatus(lockedDates.has(date)
      ? `${dayShort(date)} unlocked — it can change with the rest of the week.`
      : `${dayShort(date)} locked — Forq keeps this meal whatever else changes.`);
  };

  const toggleEatingOut = (date) => {
    setEatingOut((current) => {
      const next = new Set(current);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  const acceptWeek = () => {
    const entries = proposal.entries.filter((e) => e?.recipeId && !eatingOut.has(e.date));
    app.applyPlanEntries(entries, {
      ...(peopleOverride ? { portionsOverride: proposal.portions } : {}),
      removeSlots: [...eatingOut].map((date) => ({ date, slot: 'dinner' })),
    });
    setAcceptedMealCount(entries.length);
    setAccepted(true);
    setStatus(entries.length === 0
      ? eatingOut.size
        ? 'No dinners saved. Existing dinners on days marked Eat out were removed, and the list now follows your plan.'
        : 'No dinners saved; your existing plan and shopping list were left unchanged.'
      : peopleOverride
        ? `Week accepted — your shopping portions are now set to ${proposal.portions}.`
        : 'Week accepted — the list built itself from it.');
    onAccept?.(proposal);
  };

  if (accepted) {
    return (
      <Card className="space-y-2">
        <p className="font-extrabold text-[0.9375rem] inline-flex items-center gap-1.5">
          <Check size={16} /> Your week is in the plan
        </p>
        <p className="text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
          {acceptedMealCount > 0
            ? `${acceptedMealCount} dinner${acceptedMealCount === 1 ? '' : 's'} saved. The shopping list has been updated from your plan — pantry already subtracted.`
            : eatingOut.size > 0
              ? 'No dinners saved. Existing dinners on days marked Eat out were removed, and the list now follows your plan.'
              : 'No dinners saved. Your plan and shopping list were left unchanged.'}
        </p>
        {status && <p role="status" className="text-[0.75rem] font-semibold" style={{ color: 'var(--accent)' }}>{status}</p>}
      </Card>
    );
  }

  return (
    <section aria-label="Your week is ready">
      <Card className="!p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-[32px] w-[32px] items-center justify-center rounded-xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Sparkles size={16} />
          </span>
          <h2 className="min-w-0 flex-1 basis-32 text-[1.125rem] font-extrabold tracking-tight">Your week is ready</h2>
        </div>

        <ul
          aria-label="This week at a glance"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-1.5"
        >
          {facts.map((fact) => (
            <li
              key={fact.label}
              className="rounded-xl border px-3 py-2.5"
              style={{ borderColor: 'var(--line)', background: 'var(--card-2)' }}
            >
              <p className="text-[1.75rem] font-black leading-none tracking-tight tabular-nums">{fact.value}</p>
              <p className="mt-1 text-[0.75rem] font-semibold leading-tight" style={{ color: 'var(--muted)' }}>{fact.short}</p>
            </li>
          ))}
        </ul>

        {notes.length > 0 && (
          <ul className="space-y-1">
            {notes.map((line) => (
              <li key={line} className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                · {line}
              </li>
            ))}
          </ul>
        )}

        <div className="rounded-xl border" style={{ borderColor: 'var(--line)', background: 'var(--card-2)' }}>
          <button
            type="button"
            aria-expanded={adjustOpen}
            onClick={() => setAdjustOpen((open) => !open)}
            className="press flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2.5 text-left"
          >
            <span className="min-w-0">
              <span className="block text-[0.8125rem] font-extrabold">
                Cooking for {proposal.portions} · {strategy.label}
              </span>
              <span className="block text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {adjustOpen ? 'Close' : 'Change portions or how the week leans'}
              </span>
            </span>
            <ChevronDown
              size={16}
              className="shrink-0 transition-transform"
              style={{ color: 'var(--muted)', transform: adjustOpen ? 'rotate(180deg)' : undefined }}
            />
          </button>

          {adjustOpen && (
            <div className="space-y-3 border-t px-3 py-3" style={{ borderColor: 'var(--line)' }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.8125rem] font-extrabold">Portions per day</p>
                  <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                    {peopleOverride ? 'Saved with your plan when accepted' : 'Follows your recorded cooks'}
                  </p>
                </div>
                <Stepper
                  label="portions per day"
                  value={proposal.portions}
                  min={1}
                  max={12}
                  onChange={(n) => setPeopleOverride(n)}
                />
              </div>

              {/* One strategy at a time — each is one knob on the same generator,
                  and each names its trade-off up front. Choosing one rebuilds the
                  week and says, in sentences, what it gains and gives up. */}
              <div>
                <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
                  Optimise this week for
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {PLANNING_STRATEGIES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={strategyId === option.id}
                      onClick={() => {
                        const next = strategyId === option.id ? 'usual' : option.id;
                        setStrategyId(next);
                        const chosen = strategyFor(next);
                        setStatus(next === 'usual'
                          ? 'Back to your usual week.'
                          : `The week now leans towards ${chosen.label.toLowerCase()}.`);
                      }}
                      className="press rounded-full border px-3 py-1.5 text-[0.75rem] font-extrabold"
                      style={{
                        borderColor: strategyId === option.id ? 'var(--accent)' : 'var(--line)',
                        background: strategyId === option.id ? 'var(--accent-soft)' : 'transparent',
                        color: strategyId === option.id ? 'var(--accent)' : 'var(--muted)',
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[0.75rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {strategy.tradeOff}
                </p>
                {comparison?.lines.length > 0 && (
                  <div
                    role="note"
                    aria-label="What this week trades off"
                    className="mt-2 rounded-xl border px-3 py-2"
                    style={{ borderColor: 'var(--line)', background: 'var(--card-2)' }}
                  >
                    {comparison.lines.map((line) => (
                      <p key={line} className="text-[0.75rem] font-bold leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="mt-3 space-y-2">
        {dates.map((date) => {
          const recipeId = proposal.plan?.[date]?.dinner;
          const recipe = recipeId ? byId(recipeId) : null;
          const isOut = eatingOut.has(date);
          const isLocked = lockedDates.has(date);
          return (
            <Card key={date} className="!p-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-12 shrink-0 text-[0.75rem] font-extrabold" style={{ color: 'var(--muted)' }}>
                  {dayShort(date)}
                </span>
                {isOut ? (
                  <p className="min-w-0 flex-1 text-[0.8125rem] font-bold" style={{ color: 'var(--muted)' }}>
                    Eating out
                  </p>
                ) : recipe ? (
                  <button
                    type="button"
                    onClick={() => onOpenRecipe?.(recipe)}
                    className="press min-w-0 flex-1 basis-32 flex items-center gap-3 text-left"
                  >
                    <FoodArt recipe={recipe} className="h-[40px] w-[40px] shrink-0 rounded-xl" />
                    <span className="min-w-0">
                      <span className="block text-[0.9375rem] font-extrabold line-clamp-2">{recipe.name}</span>
                      <span className="block text-[0.75rem] font-semibold truncate" style={{ color: 'var(--muted)' }}>
                        {formatCookTime(recipe.time)} · {gbp(recipe.costPerServing, { always: true })}/serving
                      </span>
                    </span>
                  </button>
                ) : (
                  <p className="min-w-0 flex-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--faint)' }}>
                    No dinner needed
                  </p>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => regenerateMeal(date)}
                  disabled={isLocked || isOut}
                  className="press rounded-xl border px-2.5 py-1.5 text-[0.75rem] font-extrabold disabled:opacity-40"
                  style={{ borderColor: 'var(--line)' }}
                >
                  <RefreshCw size={11} className="mr-1 inline" /> Swap
                </button>
                <button
                  type="button"
                  onClick={() => toggleLock(date)}
                  aria-pressed={isLocked}
                  className="press rounded-xl border px-2.5 py-1.5 text-[0.75rem] font-extrabold"
                  style={{
                    borderColor: isLocked ? 'var(--accent)' : 'var(--line)',
                    color: isLocked ? 'var(--accent)' : 'var(--muted)',
                  }}
                >
                  <Lock size={11} className="mr-1 inline" /> {isLocked ? 'Locked' : 'Lock'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleEatingOut(date)}
                  disabled={isLocked}
                  title={isLocked ? 'Unlock this dinner before marking it as eating out.' : undefined}
                  aria-pressed={isOut}
                  className="press rounded-xl border px-2.5 py-1.5 text-[0.75rem] font-extrabold disabled:opacity-40"
                  style={{
                    borderColor: isOut ? 'var(--accent)' : 'var(--line)',
                    color: isOut ? 'var(--accent)' : 'var(--muted)',
                  }}
                >
                  <UtensilsCrossed size={11} className="mr-1 inline" /> {isOut ? 'Eating out' : 'Eat out'}
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {status && (
        <p role="status" className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--accent)' }}>{status}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={acceptWeek}
          className="press flex-1 basis-28 rounded-xl py-3.5 text-[0.9375rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Accept week <ArrowRight size={15} className="ml-1 inline" />
        </button>
        <button
          type="button"
          onClick={() => { setSeed((s) => s + 7); setStatus('A different week — everything except locked meals changed.'); }}
          className="press rounded-xl border px-4 py-3.5 text-[0.8125rem] font-extrabold"
          style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
        >
          <X size={14} className="mr-1 inline" /> Not this week
        </button>
      </div>
    </section>
  );
}
