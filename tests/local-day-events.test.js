import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLedgerEvent, ledgerEvents, replayLedger } from '../src/lib/event-ledger.js';
import { adaptationRejections, suppressionDecision } from '../src/lib/adaptation-suppression.js';
import { collectAdaptations } from '../src/lib/adaptations.js';
import { householdLearningStage } from '../src/lib/eval-metrics.js';
import { householdOutcomes } from '../src/lib/household-outcomes.js';

// 2026-05-31T23:30Z is 00:30 BST on 1 June 2026: the UTC day is still 31 May,
// the household's local day is 1 June. Every event day is a local day.
const LATE_BST = '2026-05-31T23:30:00.000Z';
const LOCAL_DAY = '2026-06-01';

const originalTz = process.env.TZ;

beforeEach(() => {
  process.env.TZ = 'Europe/London';
});

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe('ledger and adaptation event days use the local calendar', () => {
  it('stamps a ledger event with the local day, not the UTC day', () => {
    const event = createLedgerEvent('RecommendationRejected', { context: { kind: 'adaptation', key: 'chickpeas' } }, { at: LATE_BST, id: 'e1' });
    expect(event.day).toBe(LOCAL_DAY);
  });

  it('keeps a date-only stamp as given', () => {
    const event = createLedgerEvent('MealCooked', { recipeId: 'x' }, { at: LOCAL_DAY, id: 'e0' });
    expect(event.day).toBe(LOCAL_DAY);
  });

  it('holds a rejection for the full seven days after a 00:30 BST rejection', () => {
    const event = createLedgerEvent('RecommendationRejected', { context: { kind: 'adaptation', key: 'chickpeas' } }, { at: LATE_BST, id: 'e1' });
    const decision = suppressionDecision({ householdLedger: [event], day: '2026-06-08' }, 'chickpeas', { today: '2026-06-08' });
    expect(decision.state).toBe('rejected');
    expect(decision.holdDaysLeft).toBe(0);
  });

  it('reads a rejection day from an event that only carries at', () => {
    const event = { id: 'e2', type: 'RecommendationRejected', at: LATE_BST, context: { kind: 'adaptation', key: 'lentils' } };
    expect(adaptationRejections({ householdLedger: [event] }).get('lentils').rejections).toEqual([LOCAL_DAY]);
  });

  it('filters ledgerEvents by local day when an event has no day field', () => {
    const event = { id: 'e3', type: 'MealCooked', at: '2026-06-01T10:00:00.000Z', origin: 'user' };
    expect(ledgerEvents({ householdLedger: [event] }, { until: LOCAL_DAY })).toHaveLength(1);
  });

  it('rolls replay byDay up on the local day', () => {
    const projection = replayLedger([{ id: 'e4', type: 'MealCooked', at: LATE_BST }]);
    expect(Object.keys(projection.byDay)).toEqual([LOCAL_DAY]);
  });

  it('counts a recovery adaptation on the seventh local day', () => {
    const event = { id: 'w1', type: 'WeekRecovered', at: LATE_BST, repairs: [{ kind: 'swap' }], trigger: 'MealSkipped' };
    const { adaptations } = collectAdaptations({ householdLedger: [event], day: '2026-06-08' }, { today: '2026-06-08' });
    expect(adaptations.some((row) => row.id === 'recovery:w1')).toBe(true);
  });

  it('starts the learning stage on the local day', () => {
    const stage = householdLearningStage({ householdLedger: [{ id: 'e5', type: 'MealCooked', at: LATE_BST }] }, { today: LOCAL_DAY });
    expect(stage.earliest).toBe(LOCAL_DAY);
    expect(stage.daysOfHistory).toBe(0);
  });

  it('counts a planning session at 00:30 BST on its local day', () => {
    const out = householdOutcomes(
      { day: LOCAL_DAY, planningTimeHistory: [{ at: Date.parse(LATE_BST), durationMs: 60000 }] },
      { today: LOCAL_DAY, days: 1 },
    );
    expect(out.planningTimeMs.samples).toBe(1);
    expect(out.planningTimeMs.median).toBe(60000);
  });
});
