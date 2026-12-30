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
