import { describe, it, expect } from 'vitest';
import { planActions } from '../src/lib/plan-actions.js';
import { planServingsTotal, planStats } from '../src/lib/mealplan.js';
import { EMPTY_STATE } from '../src/lib/state.js';
import { byId } from '../src/data/recipes.js';

const CURRY = 'chickpea-curry';

/** The smallest honest stand-in for the store: plan actions only need set(). */
const drive = (state) => {
  const ref = { state };
  const actions = planActions((patch) => {
    const changes = typeof patch === 'function' ? patch(ref.state) : patch;
    ref.state = { ...ref.state, ...changes };
    return ref.state;
  });
  return { state: () => ref.state, actions };
};

describe('per-slot servings lifecycle', () => {
  it('sets and clears an override, and an empty slot keeps none', () => {
    const { state, actions } = drive({ ...EMPTY_STATE, plan: { '2026-07-06': { dinner: CURRY } } });
    actions.setPlanServings('2026-07-06', 'dinner', 6);
    expect(state().planServings['2026-07-06'].dinner).toBe(6);
    // Clearing the meal drops the count with it: "cooking for 6" was about
    // that dish, and a stale number must not scale the next one.
    actions.setPlanSlot('2026-07-06', 'dinner', null);
    expect(state().planServings['2026-07-06']).toBeUndefined();
  });

  it('rounds to whole people and ignores nonsense', () => {
    const { state, actions } = drive({ ...EMPTY_STATE });
    actions.setPlanServings('2026-07-06', 'dinner', 5.7);
    expect(state().planServings['2026-07-06'].dinner).toBe(6);
    actions.setPlanServings('2026-07-06', 'dinner', 0);
    expect(state().planServings['2026-07-06']).toBeUndefined();
    actions.setPlanServings('2026-07-06', 'dinner', 'eight');
    expect(state().planServings['2026-07-06']).toBeUndefined();
  });

  it('moves the override with the meal, and a swap carries both', () => {
    const { state, actions } = drive({
      ...EMPTY_STATE,
      plan: {
        '2026-07-06': { dinner: CURRY },
        '2026-07-07': { dinner: 'salmon-teriyaki' },
      },
      planServings: { '2026-07-06': { dinner: 6 } },
    });
    actions.moveMealSlot({ date: '2026-07-06', slot: 'dinner' }, { date: '2026-07-07', slot: 'dinner' });
    expect(state().plan['2026-07-07'].dinner).toBe(CURRY);
    expect(state().planServings['2026-07-07'].dinner).toBe(6);
    expect(state().planServings['2026-07-06']).toBeUndefined();
  });

  it('clearing the week clears the overrides for those dates', () => {
    const { state, actions } = drive({
      ...EMPTY_STATE,
      plan: { '2026-07-06': { dinner: CURRY } },
      planServings: { '2026-07-06': { dinner: 6 }, '2026-07-13': { dinner: 4 } },
    });
    actions.clearPlanWeek(['2026-07-06']);
    expect(state().planServings['2026-07-06']).toBeUndefined();
    expect(state().planServings['2026-07-13'].dinner).toBe(4);
  });

  it('prices the week by each meal\u2019s own headcount', () => {
    // "This week's food" must not quietly quote one person while the list
    // buys for six: the header follows the same per-slot counts the list does.
    const recipe = byId(CURRY);
    const cost = recipe.costPerServing;
    const usual = planStats({ '2026-07-06': { dinner: CURRY } }, ['2026-07-06'], { people: 2 });
    expect(usual.cost).toBe(Math.round(cost * 2 * 100) / 100);
    const guests = planStats({ '2026-07-06': { dinner: CURRY } }, ['2026-07-06'], {
      people: 2,
      servings: { '2026-07-06': { dinner: 6 } },
    });
    expect(guests.cost).toBe(Math.round(cost * 6 * 100) / 100);
  });

  it('totals the portions the range actually cooks for', () => {
    // One dinner for 6 plus one for the usual 2: eight servings, not six
    // everywhere and not the household count on every meal.
    const total = planServingsTotal(
      { '2026-07-06': { dinner: CURRY }, '2026-07-07': { dinner: CURRY } },
      ['2026-07-06', '2026-07-07'],
      { '2026-07-06': { dinner: 6 } },
      2,
    );
    expect(total).toBe(8);
    const plain = planServingsTotal({ '2026-07-06': { dinner: CURRY } }, ['2026-07-06'], {}, 3);
    expect(plain).toBe(3);
  });
});
