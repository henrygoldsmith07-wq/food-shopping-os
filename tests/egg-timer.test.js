import { describe, expect, it, vi } from 'vitest';
import { EGG_PRESETS, createEggTimerStore, drainedFraction, formatClock, presetFor, remainingAt, yolkSet } from '../src/lib/egg-timer.js';

describe('the egg timer', () => {
  it('counts 6, 7 and 9 minutes from runny to hard', () => {
    expect(EGG_PRESETS.map((preset) => preset.minutes)).toEqual([6, 7, 9]);
    expect(presetFor('hard').minutes).toBe(9);
    expect(presetFor('nonsense').id).toBe('jammy');
  });

  it('reads as a clock, never below zero', () => {
    expect(formatClock(360)).toBe('6:00');
    expect(formatClock(59)).toBe('0:59');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-4)).toBe('0:00');
  });

  it('drains from full to empty and sets the yolk late', () => {
    expect(drainedFraction(420, 420)).toBe(0);
    expect(drainedFraction(0, 420)).toBe(1);
    expect(yolkSet(420, 420)).toBe(0);
    expect(yolkSet(0, 420)).toBe(1);
    expect(yolkSet(315, 420)).toBe(0);
    expect(yolkSet(157.5, 420)).toBeCloseTo(0.5, 5);
  });

  it('derives the remaining time from the clock, not from tick count', () => {
    expect(remainingAt(1_000_000, 1_000_000)).toBe(0);
    expect(remainingAt(1_420_000, 1_000_000)).toBe(420);
    expect(remainingAt(1_420_000, 1_000_500)).toBe(420);
    expect(remainingAt(1_420_000, 1_419_001)).toBe(1);
  });

  it('finishes on time after a long background gap', () => {
    vi.useFakeTimers();
    let clock = 0;
    const done = vi.fn();
    const store = createEggTimerStore({ now: () => clock, onDone: done });
    store.toggle();
    clock += 7 * 60 * 1000;
    store.reconcile();
    expect(store.getSnapshot()).toMatchObject({ running: false, remaining: 0 });
    expect(done).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('keeps the remaining time through a pause and a tab switch', () => {
    vi.useFakeTimers();
    let clock = 0;
    const store = createEggTimerStore({ now: () => clock });
    store.toggle();
    clock += 10_000;
    store.toggle();
    expect(store.getSnapshot()).toMatchObject({ running: false, remaining: 410 });
    clock += 120_000;
    store.reconcile();
    expect(store.getSnapshot().remaining).toBe(410);
    vi.useRealTimers();
  });

  it('starts over from the chosen preset', () => {
    vi.useFakeTimers();
    let clock = 0;
    const store = createEggTimerStore({ now: () => clock });
    store.toggle();
    clock += 5_000;
    store.select('soft');
    expect(store.getSnapshot()).toMatchObject({ presetId: 'soft', running: false, remaining: 360 });
    store.toggle();
    clock += 360_000;
    store.reconcile();
    expect(store.getSnapshot().remaining).toBe(0);
    vi.useRealTimers();
  });
});
