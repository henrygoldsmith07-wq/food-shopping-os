import { afterEach, describe, expect, it, vi } from 'vitest';
import { savingsSnapshot } from '../src/lib/savings.js';

const TODAY = '2026-08-03';
const WINDOW_DAYS = 90;
const daysBefore = (days) => {
  const d = new Date(`${TODAY}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
};
const shop = (date, name, price) => ({ date, store: 'Tesco', items: [{ name, price }] });
const stateWith = (shops, list = [{ name: 'Milk', price: 1.5 }]) => ({
  day: TODAY, shoppingList: list, shops, waste: [], cooked: [],
});

describe('savings baseline window and product key', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('ignores prices older than the 90-day baseline window', () => {
    const snap = savingsSnapshot(stateWith([
      shop(daysBefore(WINDOW_DAYS + 110), 'Milk', 9.99),
      shop(daysBefore(2), 'Milk', 1.2),
    ]), TODAY, 30);
    expect(snap.baseline.covered).toBe(0);
    expect(snap.baseline.cost).toBe(0);
    expect(snap.baseline.assumption).toMatch(/No baseline/i);
    expect(snap.savings.priceBased).toBe(0);
    expect(snap.savings.honestTotal).toBe(0);
  });

  it('keeps the median when both purchases are inside the window', () => {
    const snap = savingsSnapshot(stateWith([
      shop(daysBefore(80), 'Milk', 1.2),
      shop(daysBefore(10), 'Milk', 1.4),
    ]), TODAY, 30);
    expect(snap.baseline.covered).toBe(1);
    expect(snap.baseline.cost).toBe(1.3);
    expect(snap.baseline.assumption).toMatch(/in 90 days/);
  });

  it('includes a purchase on the window boundary and excludes one day older', () => {
    const inside = savingsSnapshot(stateWith([
      shop(daysBefore(WINDOW_DAYS), 'Milk', 1.2),
      shop(daysBefore(1), 'Milk', 1.4),
    ]), TODAY, 30);
    expect(inside.baseline.covered).toBe(1);
    const outside = savingsSnapshot(stateWith([
      shop(daysBefore(WINDOW_DAYS + 1), 'Milk', 1.2),
      shop(daysBefore(1), 'Milk', 1.4),
    ]), TODAY, 30);
    expect(outside.baseline.covered).toBe(0);
  });

  it('matches plural and singular spellings through the shared product key', () => {
    const snap = savingsSnapshot(stateWith([
      shop(daysBefore(40), 'Egg', 1.5),
      shop(daysBefore(5), 'Eggs', 1.7),
    ], [{ name: 'Eggs', price: 1.0 }]), TODAY, 30);
    expect(snap.baseline.covered).toBe(1);
    expect(snap.baseline.cost).toBe(1.6);
    expect(snap.savings.priceBased).toBe(0.6);
  });

  it('falls back to today when the state carries no day instead of throwing', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-03T12:00:00'));
    expect(() => savingsSnapshot({})).not.toThrow();
    const snap = savingsSnapshot({});
    expect(snap.window.to).toBe(TODAY);
    expect(snap.window.from).toBe('2026-07-04');
  });
});
