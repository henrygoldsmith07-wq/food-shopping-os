/**
 * Boiled-egg timings and the curve the shell ring drains on. The timer is an
 * object, not a form: these numbers are the only state it needs.
 */
export const EGG_PRESETS = [
  { id: 'soft', label: 'Soft', minutes: 6, note: 'Runny yolk, set white' },
  { id: 'jammy', label: 'Jammy', minutes: 7, note: 'Jammy yolk, soft centre' },
  { id: 'hard', label: 'Hard', minutes: 9, note: 'Firm yolk all through' },
];

export const presetFor = (id) => EGG_PRESETS.find((preset) => preset.id === id) || EGG_PRESETS[1];

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** 0 when the egg goes in, 1 when it is done: how much of the ring has drained. */
export function drainedFraction(remainingSeconds, totalSeconds) {
  if (!totalSeconds) return 1;
  return Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds));
}

/** How set the yolk is: 0 runny, 1 hard. The white sets before the yolk does. */
export function yolkSet(remainingSeconds, totalSeconds) {
  return Math.min(1, Math.max(0, (drainedFraction(remainingSeconds, totalSeconds) - 0.25) / 0.75));
}

/** Seconds left against a wall-clock deadline, so a throttled tab cannot lose time. */
export function remainingAt(endsAt, now) {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/**
 * One timer for the whole app. The state lives in this store rather than in
 * the component so a running egg keeps cooking while you look at another tab,
 * and the countdown is derived from a deadline rather than counted ticks, so
 * a suspended phone does not come back claiming seven minutes are left.
 */
export function createEggTimerStore({ now = () => Date.now(), onDone = () => {} } = {}) {
  const initial = presetFor('jammy');
  let state = { presetId: initial.id, running: false, endsAt: null, remaining: initial.minutes * 60 };
  const listeners = new Set();
  let ticker = null;
  const emit = () => { for (const listener of listeners) listener(); };
  const set = (patch) => { state = { ...state, ...patch }; emit(); };
  const stopTicker = () => { if (ticker) { clearInterval(ticker); ticker = null; } };

  const reconcile = () => {
    if (!state.running) return;
    const left = remainingAt(state.endsAt, now());
    if (left === state.remaining) return;
    if (left === 0) {
      stopTicker();
      set({ running: false, endsAt: null, remaining: 0 });
      onDone();
    } else {
      set({ remaining: left });
    }
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() { return state; },
    reconcile,
    select(presetId) {
      stopTicker();
      const preset = presetFor(presetId);
      set({ presetId: preset.id, running: false, endsAt: null, remaining: preset.minutes * 60 });
    },
    toggle() {
      if (state.running) {
        reconcile();
        stopTicker();
        set({ running: false, endsAt: null });
        return;
      }
      const from = state.remaining > 0 ? state.remaining : presetFor(state.presetId).minutes * 60;
      set({ running: true, endsAt: now() + from * 1000, remaining: from });
      stopTicker();
      ticker = setInterval(reconcile, 250);
    },
    reset() {
      stopTicker();
      set({ running: false, endsAt: null, remaining: presetFor(state.presetId).minutes * 60 });
    },
  };
}
