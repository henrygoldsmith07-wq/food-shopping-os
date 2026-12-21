/**
 * The food diary, and what cooking a recipe does to everything else.
 *
 * `completeRecipe` is the big one and deserves its size: cooking a dish logs
 * it, spends the pantry it used, records whether it was the meal that was
 * planned, and remembers how long it really took. Those are one event, so they
 * are one write.
 *
 * Split out of store-api.js, which assembles these alongside the pantry,
 * shopping and household actions.
 */

import { CATALOGUE } from '../data/foods.js';
import { buildEntry, copyEntries } from './nutrition.js';
import { recipeFood } from './foodlog.js';
import { consumePantryIngredients } from './kitchen.js';
import { inferConsumption } from './pantry-intelligence.js';
import { leftoverEntry } from './mealplan.js';
import { createLeftover } from './leftover-planning.js';
import { householdPermission } from './household.js';
import { householdPortionsFor } from './portions.js';
import { appendLedgerEvent, createLedgerEvent } from './event-ledger.js';
import { uid } from './state.js';

export const diaryActions = (set) => {
  const addEntries = (entries, date) =>
    set((s) => {
      const day = date || s.day;
      if (!entries.length) return {};
      return {
        log: { ...s.log, [day]: [...(s.log[day] || []), ...entries] },
      };
    });

  /**
   * One event onto the household's history. The ledger always comes from
   * the real app state — never from the patch — so a patch that happens
   * not to carry a ledger can never erase one. Compaction lives in
   * appendLedgerEvent, shared with every other writer.
   */
  const withEvent = (s, patch, event) => appendLedgerEvent({ ...s, ...patch }, event);

  return {
    logEntries: addEntries,
    logEntry: (entry, date) => addEntries([entry], date),
    updateEntry: (id, patch, date) =>
      set((s) => {
        const day = date || s.day;
        return {
          log: { ...s.log, [day]: (s.log[day] || []).map((e) => (e.id === id ? { ...e, ...patch } : e)) },
        };
      }),
    removeEntry: (id, date) =>
      set((s) => {
        const day = date || s.day;
        return { log: { ...s.log, [day]: (s.log[day] || []).filter((e) => e.id !== id) } };
      }),
    copyMeal: ({ fromDate, fromMeal, toMeal, toDate }) =>
      set((s) => {
        const source = (s.log[fromDate] || []).filter((e) => e.meal === fromMeal);
        if (!source.length) return {};
        const day = toDate || s.day;
        const copied = copyEntries(source, { meal: toMeal || fromMeal });
        return { log: { ...s.log, [day]: [...(s.log[day] || []), ...copied] } };
      }),
    saveTemplate: (name, meal, entries) =>
      set((s) => ({
        mealTemplates: [...s.mealTemplates, {
          id: uid('tpl'),
          name: name || `${meal} template`,
          meal,
          entries: entries.map((e) => ({ ...e, time: '00:00' })),
        }],
      })),
    deleteTemplate: (id) => set((s) => ({ mealTemplates: s.mealTemplates.filter((t) => t.id !== id) })),
    applyTemplate: (id, meal) =>
      set((s) => {
        const tpl = s.mealTemplates.find((t) => t.id === id);
        if (!tpl) return {};
        const copied = copyEntries(tpl.entries, { meal: meal || tpl.meal }).map((e) => ({
          ...e,
          time: new Date().toTimeString().slice(0, 5),
          source: 'template',
        }));
        return { log: { ...s.log, [s.day]: [...(s.log[s.day] || []), ...copied] } };
      }),
    addCustomFood: (food) => set((s) => ({ customFoods: [...s.customFoods, food] })),
    removeCustomFood: (id) => set((s) => ({ customFoods: s.customFoods.filter((f) => f.id !== id) })),
    toggleFavouriteFood: (id) =>
      set((s) => ({
        favouriteFoods: s.favouriteFoods.includes(id)
          ? s.favouriteFoods.filter((x) => x !== id)
          : [...s.favouriteFoods, id],
      })),
    /**
     * Where the cook left off in a recipe. Step 0 (or a null step) clears the
     * marker: there is nothing to resume to at the top of a recipe, and a
     * finished meal clears through completeRecipe.
     */
    setCookProgress: (recipeId, step) => set((s) => {
      if (!recipeId) return s;
      const n = Math.round(Number(step));
      if (!Number.isFinite(n) || n <= 0) {
        return s.cookProgress?.recipeId === recipeId ? { ...s, cookProgress: null } : s;
      }
      if (s.cookProgress?.recipeId === recipeId && s.cookProgress.step === n) return s;
      return { ...s, cookProgress: { recipeId, step: n } };
    }),
    completeRecipe: (recipe, { leftovers = 0, actualMins = null, recommendationId = null, eatenPortions: headcountOverride = null } = {}) =>
      set((s) => {
        // The meal's own headcount (a guests night planned for 6) beats the
        // household default; a cook answering nothing keeps the usual count.
        const override = Math.round(Number(headcountOverride));
        const eatenPortions = Number.isFinite(override) && override >= 1
          ? override
          : Math.max(1, Math.round(householdPortionsFor(s).portions));
        const entry = buildEntry(recipeFood(recipe, [...CATALOGUE, ...s.customFoods]), { source: 'recipe', qty: eatenPortions });
        // Cooking a 4-serving dish for a household of 2 uses half of it.
        const consumed = householdPermission(s, 'pantry') && s.autoUsePantry
          ? consumePantryIngredients(s.pantry, recipe.ingredients, {
            learnedAliases: s.aliasMemory,
            servings: eatenPortions + Math.max(0, Number(leftovers) || 0),
            recipeServings: recipe.servings,
            today: s.day,
          })
          : { pantry: s.pantry, used: [], shortfalls: [], assumed: [], confirmationNeeded: [] };
        const inference = inferConsumption({
          recipe,
          ...consumed,
          today: s.day,
          enabled: householdPermission(s, 'pantry') && s.autoUsePantry,
        });
        const pantryEvent = { id: uid('pe'), ...inference };
        // A cook only claims a planned slot when the flow actually cooked the
        // dish that slot named. An off-plan dinner does not silently become a
        // "substitution" for the first meal of the day — that read invented a
        // substitution the household never made, and the learning layer
        // believed it. Deliberate swaps go through markMealPlanOutcome, which
        // knows the slot it is replacing.
        const plannedSlots = Object.entries(s.plan?.[s.day] || {});
        const plannedSlot = plannedSlots.find(([, recipeId]) => recipeId === recipe.id) || null;
        const plannedRecipeId = plannedSlot?.[1] || null;
        const mealPlanEvent = plannedSlot ? {
          id: uid('mpe'),
          date: s.day,
          slot: plannedSlot[0],
          plannedRecipeId,
          actualRecipeId: recipe.id,
          status: 'cooked',
          reason: null,
          source: 'user-confirmed',
          at: Date.now(),
        } : null;
        const elapsed = Number(actualMins);
        const timeEvent = Number.isFinite(elapsed) && elapsed > 0 ? {
          id: uid('ct'),
          recipeId: recipe.id,
          date: s.day,
          estimatedMins: Number(recipe.time) || null,
          actualMins: Math.round(elapsed * 10) / 10,
        } : null;
        // recommendationId ties this cook to the exact suggestion it answered
        // (see respondToRecommendation), so follow-through is attributed to
        // the decision that caused it — not to any later cook of the dish.
        return withEvent(s, {
          cooked: [...s.cooked, { recipeId: recipe.id, date: s.day }],
          // The meal is logged: there is nowhere left to resume to.
          cookProgress: s.cookProgress?.recipeId === recipe.id ? null : s.cookProgress,
          log: { ...s.log, [s.day]: [...(s.log[s.day] || []), entry] },
          mealPlanEvents: mealPlanEvent
            ? [...(s.mealPlanEvents || []).filter((item) => !(item.date === s.day && item.slot === mealPlanEvent.slot)), mealPlanEvent].slice(-500)
            : s.mealPlanEvents || [],
          cookingTimeHistory: timeEvent
            ? [...(s.cookingTimeHistory || []), timeEvent].slice(-300)
            : s.cookingTimeHistory || [],
          pantry: householdPermission(s, 'pantry') && leftovers > 0
            ? [...consumed.pantry, { id: uid('p'), low: false, ...leftoverEntry(recipe, leftovers, s.day) }]
            : consumed.pantry,
          leftovers: householdPermission(s, 'pantry') && leftovers > 0
            ? [...(s.leftovers || []).filter((item) => item.id !== `leftover-${recipe.id}-${s.day}`), createLeftover({ recipe, cookedPortions: leftovers + eatenPortions, eatenPortions, date: s.day })].slice(-200)
            : s.leftovers || [],
          pantryEvents: [...(s.pantryEvents || []), pantryEvent].slice(-100),
          lastPantryEvent: pantryEvent,
        }, createLedgerEvent('MealCooked', {
          date: s.day,
          slot: plannedSlot?.[0] || null,
          recipeId: recipe.id,
          plannedRecipeId,
          recommendationId: recommendationId || null,
          // The household cooked this in the app — a user-confirmed outcome,
          // never an inference. Provenance rides the ledger intact.
          source: 'user-confirmed',
          leftoverPortions: leftovers > 0 ? leftovers : undefined,
          actualMins: timeEvent?.actualMins ?? null,
        }, { origin: 'user' }));
      }),
  };
};
