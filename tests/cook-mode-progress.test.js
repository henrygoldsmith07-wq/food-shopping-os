import { describe, it, expect } from 'vitest';
import { byId } from '../src/data/recipes.js';
import { EMPTY_STATE } from '../src/lib/state.js';
import { diaryActions } from '../src/lib/diary-actions.js';
import { planActions } from '../src/lib/plan-actions.js';

const TODAY = '2026-12-18';

const makeStore = (initial = {}) => {
  let state = { ...EMPTY_STATE, day: TODAY, ...initial };
  const set = (patch) => {
    const changes = typeof patch === 'function' ? patch(state) : patch;
    if (changes && Object.keys(changes).length) state = { ...state, ...changes };
  };
  return { set, get: () => state };
};

describe('cook progress survives leaving cooking mode', () => {
  it('saves the step, resumes there and clears when the cook returns to the top', () => {
    const store = makeStore();
    const { setCookProgress } = diaryActions(store.set);
    setCookProgress('chickpea-curry', 3);
    expect(store.get().cookProgress).toEqual({ recipeId: 'chickpea-curry', step: 3 });
    // Back to the top: nothing left to resume to.
    setCookProgress('chickpea-curry', 0);
    expect(store.get().cookProgress).toBeNull();
  });

  it('keeps one marker only, and nonsense steps store nothing', () => {
    const store = makeStore();
    const { setCookProgress } = diaryActions(store.set);
    setCookProgress('chickpea-curry', 2);
    setCookProgress('salmon-teriyaki', 4);
    expect(store.get().cookProgress).toEqual({ recipeId: 'salmon-teriyaki', step: 4 });
    setCookProgress('salmon-teriyaki', -2);
    expect(store.get().cookProgress).toBeNull();
  });

  it('finishing the meal clears the marker in the same write', () => {
    const recipe = byId('chickpea-curry');
    const store = makeStore({ cookProgress: { recipeId: recipe.id, step: 2 } });
    const { completeRecipe } = diaryActions(store.set);
    completeRecipe(recipe, { leftovers: 0 });
    expect(store.get().cookProgress).toBeNull();
    expect(store.get().cooked).toEqual([{ recipeId: recipe.id, date: TODAY }]);
  });
});

describe('the cook\u2019s headcount follows the meal, not the household', () => {
  const recipe = byId('chickpea-curry'); // written for 4

  it('a guests night planned for 6 consumes and logs six portions', () => {
    // The list bought for 6 (yesterday's per-slot servings); the pantry and
    // diary must not quietly fall back to the household's 2.
    const store = makeStore({
      plan: { [TODAY]: { dinner: recipe.id } },
      planServings: { [TODAY]: { dinner: 6 } },
      portions: 2,
      pantry: [{ id: 'p1', name: 'Onion', qty: '3', confidence: 'definite' }],
    });
    const { completeRecipe } = diaryActions(store.set);
    completeRecipe(recipe, { leftovers: 1, eatenPortions: 6 });
    const s = store.get();
    // Diary entry carries 6 servings, not 1.
    expect(s.log[TODAY][0].servingLabel).toContain('6');
    // Leftover row records what was actually cooked: 6 eaten + 1 saved.
    expect(s.leftovers[0]).toMatchObject({ cookedPortions: 7, eatenPortions: 6 });
  });

  it('without an override the household count still applies', () => {
    const store = makeStore({
      plan: { [TODAY]: { dinner: recipe.id } },
      portions: 2,
    });
    const { completeRecipe } = diaryActions(store.set);
    completeRecipe(recipe, { leftovers: 0 });
    const s = store.get();
    expect(s.log[TODAY][0].servingLabel).toContain('2');
  });

  it('nonsense overrides fall back to the household count', () => {
    const store = makeStore({ portions: 3 });
    const { completeRecipe } = diaryActions(store.set);
    completeRecipe(recipe, { eatenPortions: 0 });
    expect(store.get().log[TODAY][0].servingLabel).toContain('3');
  });
});

describe('cooking a planned guests night keeps the plan consistent', () => {
  it('completes the planned slot like any other cook', () => {
    const recipe = byId('chickpea-curry');
    const store = makeStore({ plan: { [TODAY]: { dinner: recipe.id } } });
    const { completeRecipe } = diaryActions(store.set);
    const { setPlanServings } = planActions(store.set);
    setPlanServings(TODAY, 'dinner', 6);
    completeRecipe(recipe, { leftovers: 0, eatenPortions: 6 });
    expect(store.get().mealPlanEvents[0]).toMatchObject({ date: TODAY, slot: 'dinner', status: 'cooked' });
  });
});
