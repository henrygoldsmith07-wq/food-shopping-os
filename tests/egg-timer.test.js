import { describe, expect, it } from 'vitest';
import { EGG_PRESETS, drainedFraction, formatClock, presetFor, yolkSet } from '../src/lib/egg-timer.js';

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
});
