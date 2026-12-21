import CookGiveBack from './CookGiveBack.jsx';
import { useEffect, useRef, useState } from 'react';
import {
  Check, ExternalLink, Lightbulb, Mic, Pause, PartyPopper, Play, PlayCircle, Snowflake, TriangleAlert, Volume2, X,
} from 'lucide-react';
import { canListen, canSpeak, swipeDirection, useStepSpeech, useVoiceCommands } from '../lib/cook-voice.js';
import { slotServings } from '../lib/mealplan.js';
import { useApp } from '../lib/store.jsx';
import { recordProductEvent } from '../lib/product-analytics.js';
import { safeExternalUrl } from '../lib/recipe-tools.js';
import { suggestLeftoverSlots } from '../lib/leftover-planning.js';
import { householdPortionsFor } from '../lib/portions.js';
import { Card, Meter, Stepper } from './ui.jsx';
import { NextStepPreview, StepText, TimerTray } from './CookStepParts.jsx';

/**
 * Cooking mode: one step at a time, full screen, with timers that survive
 * navigating back and forth.
 *
 * **Hands-free** is the closest thing here to a video recipe, and it is an
 * honest one: there is no stock footage in this app and none is invented. It
 * plays the method itself — each step held on screen long enough to read, timed
 * steps running their timer before moving on. A recipe you imported from a
 * video keeps its link, and that link is offered as what it is: someone else's
 * video, on their site.
 */

const DWELL_SECONDS = 14;

function Timer({ mins, state, onChange }) {
  const left = state ? state.left : mins * 60;
  const running = state?.running ?? false;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const done = left === 0;
  return (
    <button
      onClick={() => (done ? onChange({ left: mins * 60, running: false }) : onChange({ left, running: !running }))}
      className="press mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[0.9375rem] font-extrabold tabular-nums"
      style={done
        ? { background: 'color-mix(in srgb, var(--good) 15%, transparent)', color: 'var(--good)' }
        : running
          ? { background: 'var(--accent)', color: 'var(--on-accent)' }
          : { background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}
    >
      {done
        ? <><Check size={16} strokeWidth={3} /> Done — reset</>
        : <>{running ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />} {mm}:{ss}</>}
    </button>
  );
}

export default function CookMode({ recipe, onExit, onClose, recommendationId = null }) {
  const app = useApp();
  // Exit mid-recipe should not cost the cook their place: the step survives
  // in app state and the next "Start cooking mode" resumes there.
  const savedStep = app.cookProgress?.recipeId === recipe.id ? Number(app.cookProgress.step) || 0 : 0;
  const [step, setStep] = useState(() => Math.min(savedStep, recipe.steps.length - 1));
  const [finished, setFinished] = useState(false);
  const [timers, setTimers] = useState({}); // step index -> {left, running}
  const [auto, setAuto] = useState(false);
  const [handsFreeStopped, setHandsFreeStopped] = useState(false);
  const [dwell, setDwell] = useState(DWELL_SECONDS);
  const [announcement, setAnnouncement] = useState('');
  // Leftovers are actual food, so start at zero until the cook confirms what remains.
  const [spare, setSpare] = useState(0);
  const [wakeState, setWakeState] = useState('checking');
  const [readAloud, setReadAloud] = useState(false);
  const [listening, setListening] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [startedAt] = useState(() => Date.now());

  const eaters = Math.max(1, Math.round(householdPortionsFor(app).portions));
  // The meal's own headcount (a guests night planned for 6) beats the
  // household default: the list already bought for this count, so the pantry
  // use, the diary and the leftover room must agree with it.
  const plannedSlotToday = Object.entries(app.plan?.[app.day] || {}).find(([, id]) => id === recipe.id) || null;
  const headcount = plannedSlotToday
    ? slotServings(app.planServings || {}, app.day, plannedSlotToday[0], eaters)
    : eaters;
  const cookedPortions = Math.max(Number(recipe.servings) || 1, headcount);
  const leftoverSlots = suggestLeftoverSlots(app.plan, { from: app.day, portions: spare, people: headcount });
  const plannedLeftovers = Object.values(app.plan || {}).filter((d) => d?.lunch === recipe.id || d?.dinner === recipe.id).length;
  const s = recipe.steps[step];
  const last = step === recipe.steps.length - 1;
  const videoUrl = safeExternalUrl(recipe.video);
  const pantryEvent = app.lastPantryEvent?.recipeId === recipe.id && app.lastPantryEvent?.date === app.day
    ? app.lastPantryEvent
    : null;

  useEffect(() => {
    if (finished) {
      setWakeState('released');
      return undefined;
    }
    if (!navigator.wakeLock?.request) {
      setWakeState('unsupported');
      return undefined;
    }
    let active = true;
    let lock = null;
    const acquire = async () => {
      if (!active || document.visibilityState !== 'visible' || lock) return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (!active) {
          await lock.release();
          return;
        }
        setWakeState('active');
        lock.addEventListener('release', () => {
          lock = null;
          if (active) setWakeState('released');
        });
      } catch {
        if (active) setWakeState('unavailable');
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') acquire();
    };
    acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      lock?.release();
    };
  }, [finished]);

  // Voice and swipe move between steps but never finish: logging the meal
  // spends the pantry, so that stays a deliberate tap.
  const go = (direction) => {
    setAuto(false);
    setHandsFreeStopped(false);
    if (direction === 'next') setStep((i) => Math.min(recipe.steps.length - 1, i + 1));
    if (direction === 'back') setStep((i) => Math.max(0, i - 1));
  };
  const say = useStepSpeech(finished ? '' : s?.text, readAloud);
  const voice = useVoiceCommands(listening && !finished, (command) => {
    if (command === 'next' || command === 'back') go(command);
    else if (command === 'repeat') say();
    else if (command === 'timer' && s?.timerMins) setTimers((t) => ({ ...t, [step]: { left: s.timerMins * 60, running: true } }));
  });

  const finish = () => {
    // One write: log the meal, spend the pantry it used, mark the planned
    // slot cooked and save what's left over — the step the loop used to
    // silently drop between cooking and the next plan. The recommendation
    // id, when this cook answers a suggestion, rides along so the eval
    // layer can attribute the outcome to the decision that caused it.
    app.completeRecipe(recipe, {
      leftovers: spare,
      actualMins: Math.max(1, Math.round((Date.now() - startedAt) / 60000)),
      recommendationId,
      eatenPortions: headcount,
    });
    recordProductEvent('recipe_cooked', {}, undefined, app);
    setAuto(false);
    setFinished(true);
  };

  // One interval drives every step timer, so timers survive step navigation.
  useEffect(() => {
    const id = setInterval(() => {
      setTimers((t) => {
        let changed = false;
        const next = { ...t };
        for (const k of Object.keys(next)) {
          const v = next[k];
          if (v.running && v.left > 0) {
            const left = v.left - 1;
            next[k] = { ...v, left, running: left > 0 };
            if (left === 0) navigator.vibrate?.(300);
            changed = true;
          }
        }
        return changed ? next : t;
      });
      if (auto) setDwell((d) => d - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [auto]);

  // Haptics alone cannot tell a screen-reader user that a timer finished.
  const announcedTimers = useRef(new Set());
  useEffect(() => {
    for (const k of Object.keys(timers)) {
      if (timers[k].left > 0) announcedTimers.current.delete(k);
    }
    const done = Object.keys(timers).filter((k) => timers[k].left === 0 && !announcedTimers.current.has(k));
    if (!done.length) return;
    done.forEach((k) => announcedTimers.current.add(k));
    setAnnouncement(`Timer finished for step ${Number(done[0]) + 1}.`);
  }, [timers]);

  // Keep the resume marker current. Step 0 clears it (nothing to resume to);
  // finishing clears it through completeRecipe. `app` is fresh on every
  // render, so the guard compares the stored step before writing.
  useEffect(() => {
    if (finished) return;
    if (step <= 0) {
      if (savedStep > 0) app.setCookProgress(recipe.id, 0);
      return;
    }
    if (savedStep !== step) app.setCookProgress(recipe.id, step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, finished]);

  // Hands-free: a timed step runs its timer out, everything else gets a read.
  useEffect(() => {
    if (!auto || finished) return;
    setDwell(s.timerMins ? s.timerMins * 60 : DWELL_SECONDS);
    if (s.timerMins) setTimers((t) => ({ ...t, [step]: { left: s.timerMins * 60, running: true } }));
  }, [auto, step, finished, s]);

  useEffect(() => {
    if (!auto || finished || dwell > 0) return;
    if (last) {
      setAuto(false);
      setHandsFreeStopped(true);
      setAnnouncement('Hands-free stopped. Tap Finish & log meal when you have served it.');
    } else {
      setAnnouncement(`Step ${step + 2} of ${recipe.steps.length}.`);
      setStep((i) => i + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dwell, auto, finished, last]);

  return (
    <div className="flex h-full flex-col" style={{ background: 'var(--bg)' }}>
      <p className="sr-only" role="status" aria-live="assertive">{announcement}</p>
      <div className="px-5 pt-5 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <button onClick={onExit} className="press inline-flex items-center gap-1 text-[0.8125rem] font-extrabold" style={{ color: 'var(--muted)' }}>
            <X size={14} strokeWidth={2.6} /> Exit
          </button>
          <p className="text-[0.8125rem] font-extrabold truncate px-2">{recipe.name}</p>
          <span className="text-[0.8125rem] font-bold tabular-nums" style={{ color: 'var(--faint)' }}>
            {step + 1}/{recipe.steps.length}
          </span>
        </div>
        <div className="mt-3"><Meter value={step + 1} max={recipe.steps.length} /></div>
        <TimerTray
          timers={timers}
          onToggle={(key) => setTimers((t) => (t[key] && t[key].left > 0 ? { ...t, [key]: { ...t[key], running: !t[key].running } } : t))}
          onDismiss={(key) => setTimers((t) => { const next = { ...t }; delete next[key]; return next; })}
        />
        {wakeState === 'active' && (
          <p className="mt-2 inline-flex items-center gap-1 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>
            <Lightbulb size={12} /> Screen stays awake while you cook
          </p>
        )}
      </div>

      {finished ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <PartyPopper size={56} strokeWidth={1.4} style={{ color: 'var(--accent)' }} />
          <h2 className="mt-4 text-[1.375rem] font-extrabold">Chef’s kiss!</h2>
          <p className="mt-2 text-[0.9375rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {app.hasTool?.('gamification')
              ? <>+60 XP · cooking streak: {app.streak} days.<br />Nutrition logged to today’s totals.</>
              : <>Saved. Nutrition logged to today’s totals.</>}
          </p>

          {pantryEvent && (
            <Card className="mt-5 w-full !p-3 text-left" style={{ borderColor: pantryEvent.shortfalls?.length ? 'var(--warn)' : 'var(--line)' }}>
              <p className="text-[0.75rem] font-bold" style={{ color: pantryEvent.shortfalls?.length ? 'var(--warn)' : 'var(--faint)' }}>
                Pantry deduction
              </p>
              <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {pantryEvent.explanation}
              </p>
              {pantryEvent.shortfalls?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {pantryEvent.shortfalls.map((shortfall) => (
                    <p key={shortfall.name} className="inline-flex items-start gap-1.5 text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>
                      <TriangleAlert size={13} className="mt-0.5 shrink-0" />
                      {shortfall.name}: {shortfall.short || 'amount not covered'} short
                    </p>
                  ))}
                </div>
              )}
              <CookGiveBack event={pantryEvent} onGiveBack={app.giveBackCookUse} />
              {pantryEvent.confirmationNeeded?.length > 0 && (
                <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {pantryEvent.confirmationNeeded.length} low-confidence item{pantryEvent.confirmationNeeded.length === 1 ? '' : 's'} need checking in the pantry.
                </p>
              )}
            </Card>
          )}

          {recipe.servings > 1 && (
            <Card className="mt-6 w-full !p-3 text-left">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.8125rem] font-bold inline-flex items-center gap-1.5">
                  <Snowflake size={14} style={{ color: 'var(--muted)' }} /> Portions saved for later
                </p>
                <Stepper
                  label="leftover portions"
                  value={spare}
                  onChange={(value) => { setSpare(value); app.setLeftoverPortions(recipe, value); }}
                  min={0}
                  max={cookedPortions - 1}
                />
              </div>
              <p className="mt-2 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {spare > 0
                  ? `${spare} portion${spare === 1 ? '' : 's'} of ${recipe.name} in the fridge — the next plan uses them before buying again.`
                  : 'Nothing saved for later — adjust if some is left.'}
              </p>
              {headcount !== recipe.servings && (
                <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  Cooking for {headcount} today — the pantry use follows this count, not the recipe's written {recipe.servings}.
                </p>
              )}
              {spare > 0 && leftoverSlots.length > 0 && (
                <button
                  onClick={() => app.planLeftoverMeals(recipe, leftoverSlots)}
                  className="press mt-2 w-full rounded-xl px-3 py-2 text-[0.8125rem] font-extrabold"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Plan {leftoverSlots.map((x) => `${x.slot} ${x.date.slice(5)}`).join(' + ')} as leftovers
                </button>
              )}
              {spare > 0 && leftoverSlots.length === 0 && plannedLeftovers > 0 && (
                <p className="mt-2 text-[0.75rem] font-bold" style={{ color: 'var(--accent)' }}>
                  Leftovers are in your plan — nothing to buy for them.
                </p>
              )}
              {spare > 0 && (
                <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
                  Source: cooked {recipe.name} just now · {spare} saved · best before use-by on the leftover row.
                </p>
              )}
            </Card>
          )}

          <button onClick={onClose} className="press mt-6 rounded-xl px-8 py-3.5 font-extrabold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
            Back to my day
          </button>
        </div>
      ) : (
        <>
          <div
            className="flex flex-1 flex-col justify-center px-7"
            key={step}
            onTouchStart={(event) => setTouchStart({ x: event.touches[0].clientX, y: event.touches[0].clientY })}
            onTouchEnd={(event) => {
              const direction = swipeDirection(touchStart, { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY });
              setTouchStart(null);
              if (direction) go(direction);
            }}
          >
            <p className="text-[0.8125rem] font-extrabold" style={{ color: 'var(--accent)' }}>Step {step + 1}</p>
            <StepText
              text={s.text}
              ingredients={recipe.ingredients || []}
              onStartTimer={(segment) => setTimers((t) => ({
                ...t,
                [`x:${step}:${segment.text}`]: { left: segment.seconds, running: true, label: segment.text },
              }))}
            />
            {s.timerMins && s.timerMins <= 90 && (
              <div>
                <Timer
                  mins={s.timerMins}
                  state={timers[step]}
                  onChange={(v) => setTimers((t) => ({ ...t, [step]: v }))}
                />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => { setHandsFreeStopped(false); setAuto((v) => !v); }}
                className="press inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.8125rem] font-extrabold"
                style={auto
                  ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                  : { borderColor: 'var(--line)', color: 'var(--muted)' }}
              >
                <PlayCircle size={14} /> {auto ? `Hands-free · next in ${dwell}s` : 'Hands-free walkthrough'}
              </button>
              {videoUrl && (
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="press inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.8125rem] font-extrabold"
                  style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                >
                  <ExternalLink size={13} /> Watch the original
                </a>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {canSpeak() && (
                <button type="button" onClick={() => setReadAloud((v) => !v)} aria-pressed={readAloud} className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-extrabold" style={readAloud ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : { borderColor: 'var(--line)', color: 'var(--muted)' }}>
                  <Volume2 size={13} /> {readAloud ? 'Reading steps aloud' : 'Read steps aloud'}
                </button>
              )}
              {canListen() && (
                <button type="button" onClick={() => setListening((v) => !v)} aria-pressed={listening} className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-extrabold" style={listening && voice === 'listening' ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : { borderColor: 'var(--line)', color: 'var(--muted)' }}>
                  <Mic size={13} /> {voice === 'blocked' ? 'Microphone blocked' : listening ? 'Listening: “next”, “back”, “repeat”, “start timer”' : 'Voice control'}
                </button>
              )}
            </div>
            <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>Swipe left for the next step, right to go back.</p>
            <NextStepPreview text={recipe.steps[step + 1]?.text} />
          </div>

          {last && handsFreeStopped && (
            <p className="mx-5 mb-3 rounded-xl border px-4 py-3 text-[0.8125rem] font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
              Hands-free stopped. Tap Finish & log meal when you have served it.
            </p>
          )}

          <div className="flex gap-3 px-5 pb-8 shrink-0">
            <button
              onClick={() => { setAuto(false); setHandsFreeStopped(false); setStep(Math.max(0, step - 1)); }}
              disabled={step === 0}
              className="press flex-1 rounded-xl py-4 font-extrabold disabled:opacity-35"
              style={{ background: 'var(--card)', border: '1px solid var(--line)' }}
            >
              ‹ Back
            </button>
            <button
              onClick={() => (last ? finish() : setStep(step + 1))}
              className="press flex-[2] rounded-xl py-4 font-extrabold"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                {last && <Check size={16} strokeWidth={3} />}
                {last ? 'Finish & log meal' : 'Next ›'}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
