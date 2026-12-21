/**
 * The meal plan, and what happens to it when the week does not go to plan.
 *
 * A slot that was not cooked is recorded as an outcome rather than quietly
 * cleared, because "we ordered a takeaway on Thursday" is the useful fact —
 * it is what makes next week's plan smaller and more honest. Leftovers go into
 * the pantry as portions so they can be eaten rather than forgotten.
 *
 * Every meaningful action here also appends one event to the household ledger
 * (see event-ledger.js), so Plan → Shop → Eat stays replayable end to end.
 */

import { applyEntries, clearDates, LEFTOVER_CAT, leftoverEntry, moveMeal } from './mealplan.js';
import { MAX_WEEK_TEMPLATES, snapshotWeekToTemplate, validateTemplateName } from './week-templates.js';
import { householdPermission } from './household.js';
import { uid } from './state.js';
import { appendLedgerEvent, createLedgerEvent } from './event-ledger.js';
import {
  consumePlannedLeftover,
  createLeftover as createLeftoverRecord,
} from './leftover-planning.js';

/**
 * One event onto the household's history. The ledger always comes from the
 * real app state — never from the patch — so a patch that happens not to
 * carry a ledger can never erase one. Compaction (archive of the oldest
 * events once the ledger outgrows its cap) lives in appendLedgerEvent.
 */
const withEvent = (s, patch, event) => appendLedgerEvent({ ...s, ...patch }, event);

/** Keep the first-class lifecycle record aligned with today's pantry portions. */
const syncLeftoverRecord = (records = [], recipe, day, remainingPortions) => {
  const n = Math.max(0, Math.round(Number(remainingPortions) || 0));
  const id = `leftover-${recipe?.id || 'meal'}-${day || 'today'}`;
  const existing = (records || []).find((row) => row?.id === id
    || (row?.recipeId === recipe?.id && row?.cookedDate === day));
  if (!existing) {
    if (n === 0) return records || [];
    return [...(records || []), createLeftoverRecord({ recipe, cookedPortions: n, eatenPortions: 0, date: day })].slice(-200);
  }
  const eaten = Math.max(0, Number(existing.eatenPortions) || 0);
  return (records || []).map((row) => {
    if (row !== existing) return row;
    const plannedReuse = n > 0 && row.plannedReuse
      ? { ...row.plannedReuse, portions: Math.min(n, Math.max(1, Number(row.plannedReuse.portions) || 1)) }
      : null;
    return {
      ...row,
      cookedPortions: eaten + n,
      remainingPortions: n,
      plannedReuse,
      lifecycleState: n > 0 ? (plannedReuse ? 'planned' : 'stored') : 'eaten',
    };
  });
};

export const planActions = (set) => ({
  markMealPlanOutcome: ({ date, slot, status = 'skipped', reason = null, actualRecipeId = null } = {}) =>
    set((s) => {
      const plannedRecipeId = s.plan?.[date]?.[slot];
      const allowed = ['cooked', 'skipped', 'substituted', 'unplanned', 'takeaway'];
      if (!date || !slot || !plannedRecipeId || !allowed.includes(status)) return {};
      // Validate reason against full list — including new leftovers-available, plan-too-complex, takeaway
      const validReasons = ['no-time', 'missing-ingredients', 'ingredients-missing', 'changed-preference', 'leftovers-available', 'plan-too-complex', 'not-in-the-mood', 'plans-changed', 'ate-something-else', 'takeaway', 'cooked-a-different-meal', 'other'];
      const cleanReason = validReasons.includes(reason) ? reason : (status === 'skipped' ? 'other' : null);
      const event = {
        id: uid('mpe'),
        date,
        slot,
        plannedRecipeId,
        actualRecipeId: actualRecipeId || (status === 'cooked' ? plannedRecipeId : status === 'substituted' ? actualRecipeId : null),
        status: status === 'takeaway' ? 'skipped' : status,
        reason: status === 'skipped' || status === 'takeaway' ? (cleanReason === 'takeaway' ? 'takeaway' : cleanReason) : (cleanReason === 'cooked-a-different-meal' ? 'cooked-a-different-meal' : null),
        isTakeaway: status === 'takeaway',
        leftoverUsed: reason === 'leftovers-available',
        at: Date.now(),
      };
      const existing = (s.mealPlanEvents || []).filter((item) => !(item.date === date && item.slot === slot));
      const base = {
        mealPlanEvents: [...existing, event].slice(-500),
        plan: event.status === 'skipped'
          ? { ...s.plan, [date]: { ...(s.plan[date] || {}), [slot]: plannedRecipeId } }
          : s.plan,
      };
      // The same outcome, as one replayable ledger event.
      const ledgerType = event.status === 'cooked' ? 'MealCooked'
        : event.status === 'skipped' ? 'MealSkipped'
          : 'MealCooked'; // substituted: a meal was cooked, just not the planned one
      return withEvent(s, base, createLedgerEvent(ledgerType, {
        date, slot,
        recipeId: event.actualRecipeId || plannedRecipeId,
        plannedRecipeId,
        status: event.status,
        reason: event.reason,
        substituted: event.status === 'substituted' || undefined,
      }, { origin: 'user' }));
    }),
  recordTakeaway: ({ date = null, reason = 'takeaway', note = '' } = {}) =>
    set((s) => {
      const d = date || s.day;
      const event = {
        id: uid('mpe'),
        date: d,
        slot: 'unplanned',
        plannedRecipeId: null,
        actualRecipeId: null,
        status: 'unplanned',
        reason: reason || 'takeaway',
        note: String(note || '').slice(0, 120),
        at: Date.now(),
      };
      return withEvent(s, { mealPlanEvents: [...(s.mealPlanEvents || []), event].slice(-500) },
        createLedgerEvent('MealSkipped', { date: d, slot: 'unplanned', reason: reason || 'takeaway', note: event.note, takeaway: true }, { origin: 'user' }));
    }),
  setPlanSlot: (date, slot, recipeId) =>
    set((s) => {
      const day = { ...(s.plan[date] || {}) };
      if (recipeId) day[slot] = recipeId;
      else delete day[slot];
      const plan = { ...s.plan };
      if (Object.keys(day).length) plan[date] = day;
      else delete plan[date];
      // An emptied slot keeps no serving override: "cooking for 6" was about
      // that meal, and a stale count must not scale the next dish here.
      // Planning a recipe keeps the count the household just set.
      const nextServings = { ...(s.planServings || {}) };
      if (!recipeId && nextServings[date]?.[slot]) {
        const servingDay = { ...nextServings[date] };
        delete servingDay[slot];
        if (Object.keys(servingDay).length) nextServings[date] = servingDay;
        else delete nextServings[date];
      }
      const changed = (s.plan?.[date]?.[slot] || null) !== (recipeId || null);
      if (!changed) return { ...s, plan, planServings: nextServings };
      return withEvent(s, { plan, planServings: nextServings }, createLedgerEvent('MealPlanned', { date, slot, recipeId }, { origin: 'user' }));
    }),
  setPlanServings: (date, slot, count) =>
    set((s) => {
      if (!date || !slot) return s;
      const nextServings = { ...(s.planServings || {}) };
      const day = { ...(nextServings[date] || {}) };
      const n = Math.round(Number(count));
      if (Number.isFinite(n) && n >= 1) day[slot] = n;
      else delete day[slot];
      if (Object.keys(day).length) nextServings[date] = day;
      else delete nextServings[date];
      return { ...s, planServings: nextServings };
    }),
  clearPlanWeek: (dates) => set((s) => {
    const removed = (dates || []).reduce(
      (n, d) => n + Object.keys(s.plan?.[d] || {}).length, 0,
    );
    const nextServings = { ...(s.planServings || {}) };
    for (const d of dates || []) delete nextServings[d];
    if (!removed) return { ...s, plan: clearDates(s.plan, dates), planServings: nextServings };
    return withEvent(s, { plan: clearDates(s.plan, dates), planServings: nextServings },
      createLedgerEvent('MealPlanned', { clearedDates: dates || [], removed }, { origin: 'user' }));
  }),
  moveMealSlot: (from, to) => set((s) => {
    const nextPlan = moveMeal(s.plan, from, to);
    // moveMeal returns the same object when there was nothing to move (no
    // from/to, the slot's own target, an empty slot). Any real move — plain
    // or swap — carries the plan and both serving overrides.
    if (nextPlan === s.plan) return { ...s, plan: nextPlan };
    const moved = nextPlan?.[to?.date]?.[to?.slot] || null;
    // The serving override belongs to the dish, not the slot: moving the meal
    // moves the count with it, and a swap carries both counts to their new
    // slots, so "dinner for 6" stays dinner for 6 wherever it lands.
    const nextServings = { ...(s.planServings || {}) };
    const takeCount = (d, k) => {
      const n = Number(nextServings[d]?.[k]);
      return Number.isFinite(n) ? n : null;
    };
    const putCount = (d, k, n) => {
      if (!Number.isFinite(n)) return;
      const day = { ...(nextServings[d] || {}) };
      day[k] = n;
      nextServings[d] = day;
    };
    const dropCount = (d, k) => {
      if (nextServings[d]?.[k] == null) return;
      const day = { ...nextServings[d] };
      delete day[k];
      if (Object.keys(day).length) nextServings[d] = day;
      else delete nextServings[d];
    };
    const displaced = s.plan?.[to?.date]?.[to?.slot] || null;
    const movedCount = takeCount(from?.date, from?.slot);
    const displacedCount = displaced ? takeCount(to?.date, to?.slot) : null;
    dropCount(from?.date, from?.slot);
    if (displaced) dropCount(to?.date, to?.slot);
    putCount(to?.date, to?.slot, movedCount);
    if (displaced) putCount(from?.date, from?.slot, displacedCount);
    return withEvent(s, { plan: nextPlan, planServings: nextServings },
      createLedgerEvent('MealPlanned', { date: to?.date, slot: to?.slot, recipeId: moved, movedFrom: from }, { origin: 'user' }));
  }),
  applyPlanEntries: (entries, options = {}) => set((s) => {
    // Locked meals are untouchable: "keep this meal, change the rest" must
    // survive every regeneration, recovery and Autopilot refresh.
    const locked = s.lockedMeals || {};
    const allowed = (entries || []).filter((e) => {
      if (!e?.date || !e?.slot || !e?.recipeId) return false;
      const key = `${e.date}|${e.slot}`;
      return !(key in locked) || locked[key] === e.recipeId;
    });
    const addedPlan = applyEntries(s.plan, allowed);
    const removeSlots = (options?.removeSlots || []).filter((item) =>
      item?.date && item?.slot && !(`${item.date}|${item.slot}` in locked)
      && addedPlan?.[item.date]?.[item.slot]);
    const plan = { ...addedPlan };
    for (const { date, slot } of removeSlots) {
      const day = { ...plan[date] };
      delete day[slot];
      if (Object.keys(day).length) plan[date] = day;
      else delete plan[date];
    }
    const added = allowed.length;
    if (!added && !removeSlots.length) return {};
    // A serving override was set for the dish that was in the slot. If a
    // regeneration put a different dish there (or emptied it), the count no
    // longer describes anyone; if the dish survived, the count does too.
    const nextServings = { ...(s.planServings || {}) };
    for (const date of Object.keys(nextServings)) {
      const slots = nextServings[date];
      for (const slot of Object.keys(slots)) {
        const before = s.plan?.[date]?.[slot] || null;
        const after = plan?.[date]?.[slot] || null;
        if (before !== after) {
          const day = { ...slots };
          delete day[slot];
          if (Object.keys(day).length) nextServings[date] = day;
          else delete nextServings[date];
        }
      }
    }
    const portions = Number(options?.portionsOverride);
    const changes = added > 0 && Number.isInteger(portions) && portions >= 1 && portions <= 12
      ? { plan, portionsOverride: portions }
      : { plan, planServings: nextServings };
    return withEvent(s, changes, createLedgerEvent('MealPlanned', {
      batch: added,
      removedSlots: removeSlots.length ? removeSlots : undefined,
    }, { origin: 'user' }));
  }),
  /**
   * Save the visible week as a named, replayable template. Templates are
   * library management, not plan outcomes, so — like plan simulations —
   * they carry no ledger event. Returns { ok, error } for the screen's
   * status line; the template itself lands in state.weekTemplates.
   */
  saveWeekTemplate: ({ name, dates } = {}) => {
    let result = null;
    set((s) => {
      const existing = s.weekTemplates || [];
      if (existing.length >= MAX_WEEK_TEMPLATES) {
        result = { ok: false, error: `Template shelf is full (${MAX_WEEK_TEMPLATES}) — delete one first.` };
        return {};
      }
      const nameError = validateTemplateName(name, existing);
      if (nameError) {
        result = { ok: false, error: nameError };
        return {};
      }
      const snap = snapshotWeekToTemplate(s.plan, dates, name);
      if (snap.error) {
        result = { ok: false, error: snap.error };
        return {};
      }
      result = { ok: true, template: snap.template };
      return { weekTemplates: [...existing, snap.template] };
    });
    return result || { ok: false, error: 'Could not save the template.' };
  },
  deleteWeekTemplate: (id) => set((s) => ({
    weekTemplates: (s.weekTemplates || []).filter((t) => t?.id !== id),
  })),
  renameWeekTemplate: ({ id, name } = {}) => {
    let result = null;
    set((s) => {
      const existing = s.weekTemplates || [];
      const others = existing.filter((t) => t?.id !== id);
      const nameError = validateTemplateName(name, others);
      if (nameError) {
        result = { ok: false, error: nameError };
        return {};
      }
      if (!existing.some((t) => t?.id === id)) {
        result = { ok: false, error: 'That template is gone already.' };
        return {};
      }
      result = { ok: true };
      return {
        weekTemplates: existing.map((t) => (t?.id === id ? { ...t, name: String(name).trim() } : t)),
      };
    });
    return result || { ok: false, error: 'Could not rename the template.' };
  },
  toggleMealLock: (date, slot, proposedRecipeId = null) => set((s) => {
    const key = `${date}|${slot}`;
    const lockedMeals = { ...(s.lockedMeals || {}) };
    // A caller locking what it is showing (an unsaved Autopilot proposal)
    // locks that meal, not whatever the saved plan has in the slot — otherwise
    // "lock" would silently swap the visible dinner for the saved one.
    const recipeId = lockedMeals[key] || proposedRecipeId || s.plan?.[date]?.[slot];
    if (!recipeId) return {}; // nothing to lock
    const nowLocked = !(key in lockedMeals);
    if (nowLocked) lockedMeals[key] = recipeId;
    else delete lockedMeals[key];
    return withEvent(s, { lockedMeals }, createLedgerEvent(
      nowLocked ? 'MealLocked' : 'MealUnlocked',
      { date, slot, recipeId },
      { origin: 'user' },
    ));
  }),
  saveLeftovers: (recipe, portions) =>
    set((s) => {
      if (!householdPermission(s, 'pantry') || !(portions > 0) || !recipe) return {};
      return withEvent(s,
        {
          pantry: [...s.pantry, { id: uid('p'), low: false, ...leftoverEntry(recipe, portions, s.day) }],
          leftovers: syncLeftoverRecord(s.leftovers || [], recipe, s.day, portions),
        },
        createLedgerEvent('LeftoverCreated', { name: recipe.name, recipeId: recipe.id, portions }, { origin: 'user' }));
    }),
  useLeftover: (id) =>
    set((s) => {
      if (!householdPermission(s, 'pantry')) return {};
      const row = (s.pantry || []).find((p) => p.id === id);
      if (!row) return {};
      // Consuming a saved portion is the Eat stage of a LeftoverCreated that
      // already exists — the cook flow logs the MealCooked, so no second event.
      // But the meal itself IS recorded: a leftover eaten is the outcome the
      // whole leftovers system exists for, and evaluation reads the ledger.
      const portions = (Number(row.portions) || 1) - 1;
      const leftovers = (s.leftovers || []).map((lifecycle) => {
        const linked = row.id === `p-${lifecycle.id}`
          || (row.recipeId && lifecycle.recipeId === row.recipeId && row.addedAt && lifecycle.cookedDate === row.addedAt);
        return linked ? consumePlannedLeftover(lifecycle, 1) : lifecycle;
      });
      return withEvent(s, {
        pantry: s.pantry
          .map((p) => {
            if (p.id !== id) return p;
            return { ...p, portions, qty: `${portions} portion${portions === 1 ? '' : 's'}` };
          })
          .filter((p) => p.cat !== LEFTOVER_CAT || (Number(p.portions) || 0) > 0),
        leftovers,
      },
        createLedgerEvent('MealCooked', {
          date: s.day,
          slot: null,
          recipeId: row.recipeId || null,
          leftover: true,
          leftoverId: row.id,
          name: row.name,
        }, { origin: 'user' }));
    }),
  /**
   * Reconcile today's saved portions for one dish to exactly `portions` —
   * the correction path for cooking's automatic leftover save. Zero removes
   * the rows entirely; more than saved adds a row, so the fridge always ends
   * up matching what the household says is there.
   */
  /**
   * Put saved leftovers into the plan: each given {date, slot} that is still
   * empty gets the dish, so the plan's leftover coverage stops the list
   * buying it again. Occupied slots are never overwritten.
   */
  planLeftoverMeals: (recipe, slots = []) =>
    set((s) => {
      if (!householdPermission(s, 'pantry') || !recipe?.id || !Array.isArray(slots)) return {};
      const entries = slots
        .filter((x) => x?.date && ['lunch', 'dinner'].includes(x.slot) && !s.plan?.[x.date]?.[x.slot])
        .map((x) => ({ date: x.date, slot: x.slot, recipeId: recipe.id }));
      if (!entries.length) return {};
      return withEvent(s, { plan: applyEntries(s.plan || {}, entries) },
        createLedgerEvent('MealPlanned', { leftovers: true, recipeId: recipe.id, slots: entries.map((e) => `${e.date}:${e.slot}`) }, { origin: 'user' }));
    }),
  setLeftoverPortions: (recipe, portions) =>
    set((s) => {
      if (!householdPermission(s, 'pantry') || !recipe?.id) return {};
      const n = Math.max(0, Math.round(Number(portions) || 0));
      const mine = (p) => p.cat === LEFTOVER_CAT && p.recipeId === recipe.id && p.addedAt === s.day;
      // One fridge row per dish per day: the cook's stepper sets a single
      // quantity, so stepping up rewrites that row instead of adding rows.
      // The row keeps its id and any edits (location, expiry) across steps.
      const existing = (s.pantry || []).find(mine);
      const leftovers = syncLeftoverRecord(s.leftovers || [], recipe, s.day, n);
      if (n === 0 && !existing) return leftovers === s.leftovers ? {} : { leftovers };
      const rest = (s.pantry || []).filter((p) => !mine(p));
      const fresh = leftoverEntry(recipe, n, s.day);
      const pantry = n > 0
        ? [...rest, existing
          ? { ...existing, portions: fresh.portions, qty: fresh.qty }
          : { id: uid('p'), low: false, ...fresh }]
        : rest;
      return { pantry, leftovers };
    }),

  /**
   * Settle a plan slot two devices changed differently (see
   * household-concurrency.js). The household's copy stays visible until
   * someone picks; nothing is dropped silently.
   */
  resolvePlanConflict: (conflictId, side = 'mine') =>
    set((s) => {
      const conflict = (s.planConflicts || []).find((entry) => entry.id === conflictId && entry.status !== 'resolved');
      if (!conflict) return {};
      const planConflicts = (s.planConflicts || []).map((entry) => (entry.id === conflictId
        ? { ...entry, status: 'resolved', resolution: side, resolvedAt: Date.now() }
        : entry));
      if (side !== 'theirs') return { planConflicts };
      const day = { ...(s.plan[conflict.date] || {}) };
      if (conflict.theirs?.recipeId) day[conflict.slot] = conflict.theirs.recipeId;
      else delete day[conflict.slot];
      const plan = { ...s.plan };
      if (Object.keys(day).length) plan[conflict.date] = day;
      else delete plan[conflict.date];
      return { plan, planConflicts };
    }),
});
