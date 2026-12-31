// @ts-check
/**
 * Autopilot Week — Forq prepares the household's week with as little input
 * as possible.
 *
 * This is the zero-config front door over the same machinery the plan
 * generator uses: `planGeneratorModel` + `planGeneratorInput` +
 * `buildGeneratedPlan` decide the meals, `weekPlanNeed`/`pantryCheckForPlan`
 * decide what the kitchen already covers, and `listRowsForGenerated` is the
 * one Plan → List derivation. Nothing here recomputes those answers — an
 * autopilot week and a hand-built week must agree row for row.
 *
 * Pure: same app view in, same proposal out. The UI reads the proposal and
 * applies its entries through the normal plan writes.
 */
import { buildPlan, pantryHits } from './planner.js';
import {
  entriesForGenerated,
  listRowsForGenerated,
  planGeneratorInput,
  planGeneratorModel,
} from './plan-generator-model.js';
import { planStats } from './mealplan.js';
import { pantryCheckForPlan, weekPlanNeed } from './week-loop.js';
import { householdPortionsFor } from './portions.js';
import { expiringSoon, weekDates } from './kitchen.js';
import { rescuedExpiringCount } from './loop-learning.js';

/**
 * The zero-config form the autopilot stands on. Everything the generator's
 * screen lets a person set is inferred here instead of asked: people come
 * from the learned portions, the budget from the household's own weekly
 * allowance, waste minimisation and leftover-first turn themselves on when
 * there is anything for them to work with.
 *
 * @param {any} app
 * @param {string} [emphasis] one high-level intent — never a filter panel
 */
export const autopilotForm = (app = {}, emphasis = null) => {
  const portions = householdPortionsFor(app);
  // Each emphasis is one knob on the same engine — not a second planner.
  // A person says what the week should lean towards; the generator already
  // has an input for every one of these.
  const lean = {
    'use-what-i-have': { usePantry: true, availabilityOnly: true, budget: 4 },
    'spend-less': { budget: 1.8, usePantry: true, batch: true },
    'quick-meals': { quick: true, timeAvailable: 25 },
    'more-variety': { variety: true, minimiseWaste: false },
    'less-waste': { minimiseWaste: true, leftoverFirst: true },
  }[emphasis] || {};

  return {
    scope: 'A week',
    people: portions.portions,
    budget: 2.5,
    occasion: 'Everyday',
    quick: false,
    // Busy evenings get shorter meals; a busy week is a lower-time week.
    timeAvailable: (app.calendarBusy || []).length >= 2 ? 30 : null,
    batch: false,
    usePantry: true,
    availabilityOnly: false,
    seasonal: true,
    leftoverFirst: (app.leftovers || []).length > 0,
    variety: true,
    minimiseWaste: true,
    ...lean,
    emphasis,
  };
};

/** The five intents a household actually means when they steer a week. */
export const WEEK_EMPHASIS = [
  { id: 'use-what-i-have', label: 'Use what I have' },
  { id: 'spend-less', label: 'Spend less' },
  { id: 'quick-meals', label: 'Quick meals' },
  { id: 'more-variety', label: 'More variety' },
  { id: 'less-waste', label: 'Less waste' },
];

/**
 * How much of the plan's ingredient need the kitchen already covers — the
 * same pantry truth the list is built from, never a second count.
 */
const coverageOf = (app, plan, dates) => {
  const check = pantryCheckForPlan({ ...app, plan }, dates);
  return {
    totalIngredients: check.totalIngredients,
    coveredByPantry: check.coveredByPantry,
    leftoverMeals: check.leftoverMeals,
    toBuy: check.missing,
  };
};

/** Entries for dates that can still create a shopping need — the same past-date rule weekPlanNeed applies, so the quoted item count stays the list's own count. */
const buyableEntries = (entries, app) =>
  (app.day ? entries.filter((entry) => entry.date >= app.day) : entries);

/**
 * Per-slot serving overrides that survive into a proposal. An override is
 * bound to the dish that was in the slot when it was set ("Friday for 6"), so
 * it counts here only where the proposal keeps that same dish — locked meals
 * above all. Everywhere else the flat household count applies, and accepting
 * the proposal drops the stale override (applyPlanEntries does exactly this).
 */
export const survivingServings = (app, entries) => {
  const kept = {};
  for (const entry of entries || []) {
    if (!entry?.date || !entry?.slot) continue;
    // Read the raw override: slotServings() clamps its fallback to 1, which
    // would dress "no override" up as a real count of 1 here.
    const override = Number(app.planServings?.[entry.date]?.[entry.slot]);
    if (Number.isFinite(override) && override >= 1
      && (app.plan || {})[entry.date]?.[entry.slot] === entry.recipeId) {
      kept[entry.date] = { ...(kept[entry.date] || {}), [entry.slot]: Math.round(override) };
    }
  }
  return kept;
};

/** Recalculate every visible quantity when the household changes the serving count. */
export const resizeAutopilotProposal = (app, proposal, people) => {
  const portions = Math.max(1, Math.min(12, Math.round(Number(people) || 1)));
  const form = { ...proposal.form, people: portions };
  const servings = survivingServings(app, proposal.entries);
  const stats = planStats(proposal.plan, proposal.model.planDates, { people: portions, servings });
  const listRows = listRowsForGenerated(buyableEntries(proposal.entries, app), app, portions, servings);
  const coverage = coverageOf({ ...app, portionsOverride: portions, planServings: servings }, proposal.plan, proposal.model.planDates);
  return {
    ...proposal,
    form,
    portions,
    stats,
    listRows,
    itemCount: listRows.length,
    estimatedCost: Math.round(listRows.reduce((sum, row) => sum + (Number(row.price) || 0), 0) * 100) / 100,
    plannedCost: stats.cost,
    coverage,
    leftoverMeals: coverage.leftoverMeals,
  };
};

/**
 * Ingredients the plan rescues before they go off — one shared derivation
 * with the outcome metrics (loop-learning.js), never a second count.
 */
const rescuedExpiring = (app, generated) =>
  rescuedExpiringCount(generated || [], app);

/**
 * A full week proposal: the meals, the numbers that make it inspectable, and
 * the entries ready to write through the normal plan path.
 *
 * @param {any} app
 * @param {{ seed?: number, emphasis?: string }} [options]
 */
export function autopilotWeekProposal(app = {}, { seed = 0, emphasis = null } = {}) {
  const form = autopilotForm(app, emphasis);
  const weekDatesInScope = weekDates(app.day);
  const model = planGeneratorModel(app, {
    scope: 'A week',
    planDates: weekDatesInScope,
    monthDates: weekDatesInScope,
    weekDates: weekDatesInScope,
  });
  const { input } = planGeneratorInput(app, form, model, seed);
  // buildPlan answers with `{ meals, ... }` — same normalisation the generator
  // screen applies (`plan?.meals`).
  const generated = buildPlan(input, seed)?.meals || [];
  const entries = entriesForGenerated(generated, 'A week', model.planDates, app.day);

  // Locked meals win before anything else: "keep this meal, change the
  // rest" must hold inside the proposal itself, so a regenerate never even
  // proposes changing what the household locked.
  const locked = app.lockedMeals || {};
  const merged = entries.map((entry) => {
    const key = `${entry.date}|${entry.slot}`;
    return key in locked ? { ...entry, recipeId: locked[key] } : entry;
  });

  const plan = {};
  for (const entry of merged) {
    if (!entry?.recipeId) continue;
    plan[entry.date] = { ...(plan[entry.date] || {}), [entry.slot]: entry.recipeId };
  }

  const servings = survivingServings(app, merged);
  const stats = planStats(plan, model.planDates, { people: form.people, servings });
  const coverage = coverageOf({ ...app, planServings: servings }, plan, model.planDates);
  const rows = listRowsForGenerated(buyableEntries(merged, app), app, form.people, servings);

  const busyDates = model.planDates.filter((date) => model.busyDates.has(date));
  // Meals the kitchen already covers entirely — leftovers eating a dinner
  // slot is the cheapest week there is.
  const rescued = rescuedExpiring(app, generated);

  return {
    form,
    model,
    // The merged set: generated meals with locked meals held in place, so
    // accepting writes exactly what the household reviewed.
    entries: merged,
    plan,
    generated: generated || [],
    stats,
    coverage,
    // One composed need source (weekPlanNeed) for the item count the summary
    // quotes: the same rows the shopping list would receive.
    listRows: rows,
    itemCount: rows.length,
    // What the basket should cost at the generator's estimated per-serving
    // prices. Explicitly an estimate — the receipts say what it really was.
    estimatedCost: Math.round(rows.reduce((sum, row) => sum + (Number(row.price) || 0), 0) * 100) / 100,
    plannedCost: stats.cost,
    rescuedExpiring: rescued,
    // The pantry check counts only meals fully covered by saved portions,
    // with expiry and household size applied, just like the shopping list.
    leftoverMeals: coverage.leftoverMeals,
    busyDaysChanged: busyDates.length,
    busyDates,
    portions: form.people,
  };
}

/**
 * The human summary lines behind "Your week is ready" — only the facts that
 * held, in the order a person reads them. Numbers come from the proposal
 * itself so the copy can never disagree with the plan it describes.
 *
 * @param {ReturnType<typeof autopilotWeekProposal>} proposal
 */
export function autopilotWeekFacts(proposal) {
  const facts = [];
  const meals = proposal.stats.meals;
  if (meals) facts.push({ value: String(meals), label: meals === 1 ? 'dinner planned' : 'dinners planned', short: meals === 1 ? 'dinner' : 'dinners' });
  facts.push({ prefix: 'about ', value: `£${(proposal.plannedCost || 0).toFixed(0)}`, label: 'of food', short: 'on food' });
  facts.push({ value: String(proposal.itemCount), label: proposal.itemCount === 1 ? 'item to buy' : 'items to buy', short: proposal.itemCount === 1 ? 'item' : 'items' });
  return facts;
}

export function autopilotWeekSummary(proposal) {
  const lines = autopilotWeekFacts(proposal).map((fact) => `${fact.prefix || ''}${fact.value} ${fact.label}`);
  if (proposal.rescuedExpiring > 0) {
    lines.push(`${proposal.rescuedExpiring} ingredient${proposal.rescuedExpiring === 1 ? '' : 's'} rescued before expiry`);
  }
  if (proposal.leftoverMeals > 0) {
    lines.push(`${proposal.leftoverMeals} meal${proposal.leftoverMeals === 1 ? '' : 's'} covered by leftovers`);
  }
  if (proposal.coverage.coveredByPantry > 0) {
    lines.push(`${proposal.coverage.coveredByPantry} ingredient${proposal.coverage.coveredByPantry === 1 ? '' : 's'} already in your kitchen`);
  }
  if (proposal.busyDaysChanged > 0) {
    lines.push(`${proposal.busyDaysChanged} meal${proposal.busyDaysChanged === 1 ? '' : 's'} moved around busy days`);
  }
  return lines;
}

/**
 * Swap one meal of a proposal in place, keeping every other meal exactly as
 * the household last saw it. Regenerating the whole week to change one dinner
 * is how autopilots lose trust.
 *
 * @param {any} app
 * @param {ReturnType<typeof autopilotWeekProposal>} proposal
 * @param {string} date
 * @param {{ seed?: number, exclude?: string[] }} [options]
 */
export function regenerateProposalMeal(app, proposal, date, { seed = 1, exclude = [] } = {}) {
  const locked = app.lockedMeals || {};
  // A locked meal is never swapped — "keep this meal" outranks the user's
  // own swap button too, and the UI disables it. Guarded here so any other
  // caller respects the same rule.
  if (`${date}|dinner` in locked) return null;
  const blocked = new Set([...exclude, proposal.plan?.[date]?.dinner].filter(Boolean));
  const form = proposal.form;
  const model = proposal.model;
  const { input } = planGeneratorInput(app, form, model, seed);
  const generated = buildPlan({ ...input, dates: [date], days: 1 }, seed)?.meals || [];
  const replacement = generated.find((recipe) => recipe && !blocked.has(recipe.id))
    || generated.find((recipe) => recipe && recipe.id !== proposal.plan?.[date]?.dinner);
  if (!replacement) return null;

  return applyProposalSwaps(app, proposal, { [date]: replacement.id });
}

/**
 * Apply per-day dinner swaps on top of a proposal. Swaps are kept as data
 * (date -> recipe id) rather than as a snapshot proposal, so they survive the
 * proposal being rebuilt whenever app state changes (a lock, a sync, a tick).
 * Locked meals always win over a swap.
 *
 * @param {any} app
 * @param {ReturnType<typeof autopilotWeekProposal>} proposal
 * @param {Record<string, string>} dinners
 * @param {number} [people]
 */
export function applyProposalSwaps(app, proposal, dinners = {}, people = proposal.form.people) {
  const locked = app.lockedMeals || {};
  const plan = { ...proposal.plan };
  for (const [date, recipeId] of Object.entries(dinners || {})) {
    if (!recipeId || `${date}|dinner` in locked) continue;
    plan[date] = { ...(plan[date] || {}), dinner: recipeId };
  }
  // Locked meals elsewhere in the week survive the rebuild untouched.
  for (const [key, recipeId] of Object.entries(locked)) {
    const [lockedDate, slot] = key.split('|');
    if (!proposal.model.planDates.includes(lockedDate)) continue;
    plan[lockedDate] = { ...(plan[lockedDate] || {}), [slot]: recipeId };
  }
  const entries = Object.entries(plan).flatMap(([d, slots]) =>
    Object.entries(slots).map(([slot, recipeId]) => ({ date: d, slot, recipeId })));
  return resizeAutopilotProposal(app, { ...proposal, plan, entries }, people);
}
