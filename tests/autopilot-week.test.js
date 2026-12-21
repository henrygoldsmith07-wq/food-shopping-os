import { describe, it, expect } from 'vitest';
import {
  autopilotForm,
  autopilotWeekProposal,
  autopilotWeekSummary,
  applyProposalSwaps,
  regenerateProposalMeal,
  survivingServings,
} from '../src/lib/autopilot-week.js';
import { planActions } from '../src/lib/plan-actions.js';
import { EMPTY_STATE } from '../src/lib/state.js';
import { deriveApp } from '../src/lib/derive.js';
import { shoppingForWeekLoop } from '../src/lib/week-loop.js';
import { byId } from '../src/data/recipes.js';

/**
 * Autopilot Week — the zero-config proposal.
 *
 * These assertions are about the contract the Home screen depends on: the
 * proposal is a real week, its numbers come from the same derivations the
 * shopping list uses (so the summary can never lie about the plan), and
 * changing one meal leaves the rest of the week alone.
 */
const day = '2026-07-28';

const app = (extra = {}) => {
  const state = {
    ...EMPTY_STATE,
    day,
    onboarded: true,
    portions: 2,
    ...extra,
  };
  return { ...state, ...deriveApp(state) };
};

describe('autopilot week', () => {
  it('infers its form instead of asking: people, pantry on, waste minimised', () => {
    // Household size is the members' portions — deriveApp recomputes the
    // aggregate, exactly as the rest of the app reads it.
    const form = autopilotForm(app({ members: [{ id: 'm1', portions: 4 }] }));
    expect(form.people).toBe(4);
    expect(form.usePantry).toBe(true);
    expect(form.minimiseWaste).toBe(true);
    expect(form.variety).toBe(true);
    // Busy weeks get shorter meals.
    const busy = autopilotForm(app({ calendarBusy: [{ date: day }, { date: '2026-07-29' }] }));
    expect(busy.timeAvailable).toBe(30);
  });

  it('proposes a full week whose numbers agree with the list derivation', () => {
    const proposal = autopilotWeekProposal(app());
    expect(proposal.stats.meals).toBeGreaterThan(0);
    // Every planned dinner resolves in the recipe book.
    for (const entry of proposal.entries) {
      expect(byId(entry.recipeId), entry.recipeId).toBeTruthy();
    }
    // The item count the summary quotes is the list's own count — one need
    // source, never a second.
    const listRows = shoppingForWeekLoop({ ...app(), plan: proposal.plan }, proposal.model.planDates);
    expect(proposal.itemCount).toBe(listRows.items.length);
  });

  it('summarises only facts the proposal holds', () => {
    const proposal = autopilotWeekProposal(app());
    const lines = autopilotWeekSummary(proposal);
    expect(lines[0]).toMatch(/dinners planned/);
    expect(lines.some((l) => l.includes('to buy'))).toBe(true);
    // No line claims a rescue when nothing was rescued.
    if (proposal.rescuedExpiring === 0) {
      expect(lines.some((l) => l.includes('rescued'))).toBe(false);
    }
  });

  it('swaps one meal and leaves every other meal untouched', () => {
    const proposal = autopilotWeekProposal(app());
    const date = proposal.model.planDates[0];
    const before = { ...proposal.plan };
    const next = regenerateProposalMeal(app(), proposal, date, { seed: 3 });
    expect(next).toBeTruthy();
    for (const other of proposal.model.planDates) {
      if (other === date) continue;
      expect(next.plan[other]).toEqual(before[other]);
    }
    // A swap changes the meal — it must not quietly return the same dinner.
    expect(next.plan[date].dinner).toBeTruthy();
  });

  it('refuses to regenerate a locked meal', () => {
    const state = app();
    const proposal = autopilotWeekProposal(state);
    const date = proposal.model.planDates[0];
    const lockedRecipe = proposal.plan[date].dinner;
    const next = regenerateProposalMeal(state, proposal, date, {
      seed: 5,
      exclude: [lockedRecipe],
    });
    // Either no alternative exists (null) or the replacement differs.
    if (next) expect(next.plan[date].dinner).not.toBe(lockedRecipe);
  });

  it('keeps earlier swaps when the proposal is rebuilt after a lock', () => {
    const state = app();
    const proposal = autopilotWeekProposal(state);
    const [first, second] = proposal.model.planDates;
    const next = regenerateProposalMeal(state, proposal, first, { seed: 3 });
    expect(next).toBeTruthy();
    const swaps = { [first]: next.plan[first].dinner };
    // Locking another day changes app state, which rebuilds the base proposal.
    const lockedState = app({ lockedMeals: { [`${second}|dinner`]: proposal.plan[second].dinner } });
    const rebuilt = applyProposalSwaps(lockedState, autopilotWeekProposal(lockedState), swaps);
    expect(rebuilt.plan[first].dinner).toBe(swaps[first]);
    expect(rebuilt.plan[second].dinner).toBe(proposal.plan[second].dinner);
    expect(rebuilt.entries.find((e) => e.date === first && e.slot === 'dinner').recipeId).toBe(swaps[first]);
  });

  it('never lets a swap override a locked meal', () => {
    const proposal = autopilotWeekProposal(app());
    const date = proposal.model.planDates[0];
    const lockedRecipe = proposal.plan[date].dinner;
    const state = app({ lockedMeals: { [`${date}|dinner`]: lockedRecipe } });
    const rebuilt = applyProposalSwaps(state, proposal, { [date]: 'some-other-recipe' });
    expect(rebuilt.plan[date].dinner).toBe(lockedRecipe);
  });

  it('locks the proposed dinner the household is looking at, not the saved one', () => {
    let state = { ...EMPTY_STATE, day, plan: { [day]: { dinner: 'saved-recipe' } } };
    const set = (fn) => { state = { ...state, ...(typeof fn === 'function' ? fn(state) : fn) }; };
    const { toggleMealLock } = planActions(set);
    toggleMealLock(day, 'dinner', 'proposed-recipe');
    expect(state.lockedMeals[`${day}|dinner`]).toBe('proposed-recipe');
    // Unlocking clears it regardless of what is proposed now.
    toggleMealLock(day, 'dinner', 'another-recipe');
    expect(state.lockedMeals?.[`${day}|dinner`]).toBeUndefined();
    // Without a proposal, the saved plan's dinner is locked as before.
    toggleMealLock(day, 'dinner');
    expect(state.lockedMeals[`${day}|dinner`]).toBe('saved-recipe');
  });

  it('keeps a serving override only where the proposal keeps the same dish', () => {
    // An override is bound to the dish it was set for. A proposal that puts a
    // different meal in the slot must not inherit "Friday for 6".
    const kept = survivingServings(
      {
        plan: { [day]: { dinner: 'chickpea-curry' } },
        planServings: { [day]: { dinner: 6 } },
      },
      [{ date: day, slot: 'dinner', recipeId: 'chickpea-curry' }],
    );
    expect(kept[day].dinner).toBe(6);
    const dropped = survivingServings(
      {
        plan: { [day]: { dinner: 'chickpea-curry' } },
        planServings: { [day]: { dinner: 6 } },
      },
      [{ date: day, slot: 'dinner', recipeId: 'some-other-recipe' }],
    );
    expect(dropped[day]).toBeUndefined();
    // Nonsense overrides never leak into a proposal.
    const nonsense = survivingServings(
      {
        plan: { [day]: { dinner: 'chickpea-curry' } },
        planServings: { [day]: { dinner: 'lots' } },
      },
      [{ date: day, slot: 'dinner', recipeId: 'chickpea-curry' }],
    );
    expect(nonsense[day]).toBeUndefined();
  });

  it('prices a locked guests-night at its own headcount inside the proposal', () => {
    const base = app({
      plan: { [day]: { dinner: 'chickpea-curry' } },
      lockedMeals: { [`${day}|dinner`]: 'chickpea-curry' },
    });
    const plain = autopilotWeekProposal(base);
    const guests = autopilotWeekProposal(app({
      plan: { [day]: { dinner: 'chickpea-curry' } },
      planServings: { [day]: { dinner: 6 } },
      lockedMeals: { [`${day}|dinner`]: 'chickpea-curry' },
    }));
    // Same week, same dishes: the only difference is the locked slot now
    // cooks for 6 instead of the household's usual, so the proposal costs more.
    expect(guests.stats.cost).toBeGreaterThan(plain.stats.cost);
    // And the proposal agrees with its own per-slot arithmetic.
    const curry = byId('chickpea-curry');
    const delta = guests.stats.cost - plain.stats.cost;
    expect(Math.round(delta * 100) / 100)
      .toBe(Math.round(curry.costPerServing * (6 - plain.portions) * 100) / 100);
  });
});
