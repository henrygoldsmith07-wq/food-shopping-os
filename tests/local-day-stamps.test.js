import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dayStamp } from '../src/lib/kitchen-dates.js';
import { recordLivePriceCheck } from '../src/lib/live-price-history.js';
import { recordProduct } from '../src/lib/product-catalogue.js';
import { clearMonidRollup, monidRollup, recordMonidOutcomes } from '../src/lib/monid-rollup.js';
import { buildDomainCommands } from '../src/lib/store-commands.js';
import { EMPTY_STATE } from '../src/lib/state.js';

// 00:30 on 1 June in London is still 31 May in UTC. Every date in Forq is a
// local 'YYYY-MM-DD' day (kitchen-dates.js), so nothing stamped at this hour
// may land on yesterday.
const LATE_BST = new Date('2026-06-01T00:30:00+01:00');
const LOCAL_DAY = '2026-06-01';

const entry = {
  name: 'milk',
  perRetailer: [{ retailerId: 'tesco', retailer: 'Tesco', price: 1.45, name: 'Tesco Milk 2.27L' }],
};

describe('local-day stamps after midnight in British Summer Time', () => {
  const originalTz = process.env.TZ;

  beforeEach(() => {
    process.env.TZ = 'Europe/London';
    vi.useFakeTimers();
    vi.setSystemTime(LATE_BST);
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    clearMonidRollup();
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it('reads the local day, not the UTC day, at 00:30 BST', () => {
    expect(dayStamp()).toBe(LOCAL_DAY);
    expect(LATE_BST.toISOString().slice(0, 10)).toBe('2026-05-31');
  });

  it('stamps a live price check with the local day', () => {
    const store = recordLivePriceCheck({}, 'milk', entry);
    expect(store.milk.points.map((point) => point.date)).toEqual([LOCAL_DAY]);
  });

  it('stamps a product catalogue row with the local day', () => {
    const store = recordProduct({}, 'milk', entry);
    expect(store.milk.lastSeen).toBe(LOCAL_DAY);
    expect(store.milk.shops.tesco.seenAt).toBe(LOCAL_DAY);
  });

  it('records and rolls up Monid outcomes on the local day', () => {
    const store = recordMonidOutcomes({ beans: { monid: { status: 'ok', rows: 1 } } });
    expect(store[LOCAL_DAY]).toEqual({ filled: 1, missed: 0, failed: 0, paused: 0 });
    expect(store['2026-05-31']).toBeUndefined();
    const rollup = monidRollup();
    expect(rollup.days.at(-1).date).toBe(LOCAL_DAY);
    expect(rollup.days[0].date).toBe('2026-05-26');
    expect(rollup.totals.filled).toBe(1);
  });

  it('stamps a wasted ingredient with the local day when no day is set', () => {
    let state = { ...EMPTY_STATE, day: '', waste: [] };
    const commands = buildDomainCommands((patch) => {
      state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
    });
    commands.wasteIngredients({ name: 'Milk', reason: 'expired' });
    expect(state.waste.at(-1).date).toBe(LOCAL_DAY);
  });

  it('keeps the household day when one is already set', () => {
    let state = { ...EMPTY_STATE, day: '2026-06-02', waste: [] };
    const commands = buildDomainCommands((patch) => {
      state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
    });
    commands.wasteIngredients({ name: 'Milk', reason: 'expired' });
    expect(state.waste.at(-1).date).toBe('2026-06-02');
  });
});
