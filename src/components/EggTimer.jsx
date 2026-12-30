import { useEffect, useSyncExternalStore } from 'react';
import { EGG_PRESETS, createEggTimerStore, drainedFraction, formatClock, presetFor, yolkSet } from '../lib/egg-timer.js';

const RADIUS = 86;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Two sine blips through WebAudio: the only sound in the app, and optional. */
function playChime() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    [880, 1318].forEach((hz, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = ctx.currentTime + index * 0.16;
      osc.type = 'sine';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.55);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    // The chime is a nicety; the ring and the numeral carry the timer.
  }
}

const timer = createEggTimerStore({ onDone: playChime });
const subscribe = (listener) => timer.subscribe(listener);
const snapshot = () => timer.getSnapshot();

/**
 * The egg timer is one object: a shell whose ring drains and a yolk that sets
 * as the minutes go. The three presets and the clock are the only controls.
 * The state lives in a module store, so switching tabs does not stop the egg.
 */
export default function EggTimer() {
  const state = useSyncExternalStore(subscribe, snapshot, snapshot);
  const { presetId, running, remaining } = state;
  const preset = presetFor(presetId);
  const total = preset.minutes * 60;

  useEffect(() => {
    const onVisible = () => timer.reconcile();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const drained = drainedFraction(remaining, total);
  const set = yolkSet(remaining, total);
  const done = remaining === 0;
  const started = running || drained > 0;

  return (
    <section aria-label="Egg timer" className="flex flex-col items-center pt-2">
      <svg viewBox="0 0 200 200" className="h-[176px] w-[176px]" aria-hidden="true">
        <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle
          cx="100"
          cy="100"
          r={RADIUS}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * drained}
          transform="rotate(-90 100 100)"
          style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.2, 1.4, 0.4, 1)' }}
        />
        <ellipse cx="100" cy="98" rx="56" ry="70" fill="var(--card)" stroke="var(--line)" strokeWidth="2" />
        <ellipse cx="79" cy="67" rx="14" ry="20" fill="var(--ink)" opacity="0.05" className={running ? 'animate-pulse' : ''} />
        <circle
          cx="100"
          cy="104"
          r={24 + 4 * set}
          fill={`color-mix(in oklab, #f0a02a ${Math.round(100 - 62 * set)}%, #e9cb74)`}
          style={{ transition: 'r 900ms cubic-bezier(0.2, 1.4, 0.4, 1), fill 900ms linear' }}
        />
        <circle cx="100" cy="104" r={24 + 4 * set} fill="none" stroke="var(--ink)" strokeOpacity="0.08" strokeWidth="2" />
      </svg>

      <p role="timer" className="mt-1 text-[2.25rem] font-black leading-none tabular-nums">{formatClock(remaining)}</p>
      <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{preset.note}</p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        {EGG_PRESETS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={presetId === option.id}
            onClick={() => timer.select(option.id)}
            className="press rounded-full border px-3 py-1.5 text-[0.75rem] font-extrabold"
            style={{
              borderColor: presetId === option.id ? 'var(--accent)' : 'var(--line)',
              background: presetId === option.id ? 'var(--accent-soft)' : 'transparent',
              color: presetId === option.id ? 'var(--accent)' : 'var(--muted)',
            }}
          >
            {option.label} {option.minutes}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => timer.toggle()}
          className="press rounded-xl px-5 py-2.5 text-[0.9375rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          {running ? 'Pause' : done ? 'Go again' : 'Start'}
        </button>
        {started && !done && (
          <button
            type="button"
            onClick={() => timer.reset()}
            className="press rounded-xl border px-4 py-2.5 text-[0.8125rem] font-extrabold"
            style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
          >
            Reset
          </button>
        )}
      </div>

    </section>
  );
}
