import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/data/productModes.js', () => ({ notificationKindsForMode: () => [] }));

import { wasteCauseBreakdown } from '../src/lib/waste-log.js';
import { outcomeDashboard } from '../src/lib/outcome-dashboard.js';
import { householdOutcomes } from '../src/lib/household-outcomes.js';
import { evaluateHouseholdTrend } from '../src/lib/eval-metrics.js';
import { runoutPredictionFor } from '../src/lib/consumption-predictions.js';
import { icsFor } from '../src/lib/reminder-suggest.js';

// Noon-anchored dates converted with toISOString().slice(0, 10) read the UTC
// day, which is the day before in UTC+13/+14 and the day after in UTC-12.
// Every window and prediction here is a local calendar day (kitchen-dates.js).
const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe('day arithmetic stays on the local calendar in UTC+13 (NZ summer)', () => {
  beforeEach(() => {
    process.env.TZ = 'Pacific/Auckland';
  });

  it('keeps the 21-day waste window on the local day', () => {
    const breakdown = wasteCauseBreakdown(
      {
        day: '2026-12-23',
        waste: [
          { date: '2026-12-01', cat: 'Other', cost: 5 },
          { date: '2026-12-02', cat: 'Other', cost: 3 },
        ],
      },
      { today: '2026-12-23' },
    );
    expect(breakdown.leftoverBought).toEqual({ count: 1, cost: 3 });
  });

  it('counts today in the outcome dashboard window', () => {
    const dash = outcomeDashboard(
      {
        day: '2026-12-23',
        plan: { '2026-12-23': { dinner: 'chicken-traybake' } },
        cooked: [{ date: '2026-12-23', recipeId: 'chicken-traybake' }],
        mealPlanEvents: [{ date: '2026-12-23', slot: 'dinner', plannedRecipeId: 'chicken-traybake', status: 'cooked' }],
      },
      { today: '2026-12-23', windowDays: 7 },
    );
    expect(dash.adherence.planned).toBe(1);
    expect(dash.adherence.cooked).toBe(1);
  });

  it('starts the household window on the local day', () => {
    const out = householdOutcomes(
      {
        day: '2026-12-23',
        shops: [
          { date: '2026-12-16', total: 40 },
          { date: '2026-12-23', total: 40 },
        ],
      },
      { today: '2026-12-23', days: 7 },
    );
    expect(out.window.from).toBe('2026-12-17');
    expect(out.spend.trips).toBe(1);
  });

  it('keeps the latest-four-weeks trend window on the local day', () => {
    const trend = evaluateHouseholdTrend(
      {
        cooked: [
          { date: '2026-11-24', recipeId: 'x' },
          { date: '2026-12-23', recipeId: 'x' },
        ],
        shops: [],
        waste: [],
        mealPlanEvents: [],
        householdLedger: [],
      },
      { today: '2026-12-23' },
    );
    expect(trend.latest.cooked).toBe(1);
  });

  it('predicts runout and buy-by dates on the local calendar', () => {
    const shops = [
      { date: '2026-12-16', items: [{ name: 'Milk', quantity: 1 }] },
      { date: '2026-12-23', items: [{ name: 'Milk', quantity: 1 }] },
    ];
    const runout = runoutPredictionFor({ name: 'Milk', quantity: 2 }, shops, { today: '2026-12-23' });
    expect(runout.runoutDate).toBe('2027-01-06');
    expect(runout.buyByDate).toBe('2027-01-05');
  });
});

describe('day arithmetic stays on the local calendar in UTC-12', () => {
  beforeEach(() => {
    process.env.TZ = 'Etc/GMT+12';
  });

  it('keeps the 21-day waste window on the local day', () => {
    const breakdown = wasteCauseBreakdown(
      { day: '2026-12-23', waste: [{ date: '2026-12-02', cat: 'Other', cost: 3 }] },
      { today: '2026-12-23' },
    );
    expect(breakdown.leftoverBought).toEqual({ count: 1, cost: 3 });
  });
});

describe('calendar export uses the local day for a Date start', () => {
  beforeEach(() => {
    process.env.TZ = 'Europe/London';
  });

  it('starts on 1 June, not 31 May, at 00:30 BST', () => {
    const at = new Date('2026-06-01T00:30:00+01:00');
    const { text } = icsFor(
      [{ id: 'r1', on: true, kind: 'shop', times: ['09:00'], days: [0] }],
      { from: at, now: at },
    );
    expect(text).toContain('DTSTART:20260601T090000');
  });

  it('keeps a string day as given', () => {
    const { text } = icsFor(
      [{ id: 'r1', on: true, kind: 'shop', times: ['09:00'], days: [0] }],
      { from: '2026-06-01', now: new Date('2026-06-01T00:30:00+01:00') },
    );
    expect(text).toContain('DTSTART:20260601T090000');
  });
});
