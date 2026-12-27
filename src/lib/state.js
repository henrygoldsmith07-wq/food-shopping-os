/**
 * The shape of the app's state, and the pure helpers that read or roll it over.
 *
 * Kept apart from the provider in `store.jsx` so that what a Forq install *is*
 * — an empty kitchen with nothing pretended — can be read, and tested, without
 * mounting React.
 *
 * This module deliberately imports no reference data. It is on the boot path:
 * storage reads it, hydration writes it, and every screen's state object is
 * built from it. Pulling the food catalogue or the recipe book in through here
 * would put both of them in the first paint, so the two helpers that did need
 * the catalogue now live in `food-lookup.js`, which is loaded with the rest of
 * the reference data instead.
 */

import { DEFAULT_TARGETS } from '../data/nutrients.js';
import { dayStamp } from './kitchen-dates.js';
import { STORAGE_KEY, STATE_VERSION } from './state-versions.js';

export { STORAGE_KEY, STATE_VERSION };

/* ---------- Pure helpers (exported for tests) ---------- */
/** XP per level — one line of arithmetic, kept beside the state it levels. */
export const XP_PER_LEVEL = 160;
export const levelFromXp = (xp) => Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
export const xpIntoLevel = (xp) => Math.max(0, xp) % XP_PER_LEVEL;

export const todayStamp = dayStamp;

/**
 * New calendar day → zero the trackers that only mean anything today. The
 * diary, pantry, list and history are all keyed by date, so they carry over
 * untouched and a new day simply starts empty.
 */
export const rolloverDay = (state, today = todayStamp()) =>
  state.day === today ? state : { ...state, day: today, water: 0, waterExtraMl: 0 };

/** A logged entry, re-read as a catalogue food (recents survive edits). */
export const foodFromEntry = (e) => ({
  id: e.foodId,
  name: e.name,
  brand: e.brand,
  emoji: e.emoji,
  unit: e.unit || 'g',
  per100: e.per100,
  source: 'recent',
  tags: [],
  servings: [{ label: e.servingLabel || `${e.grams} ${e.unit || 'g'}`, grams: e.grams }],
});

export const ACCENT_IDS = ['mono', 'forest', 'ocean', 'wine', 'honey', 'sage', 'clay', 'ink'];

export const uid = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * A brand new kitchen: nothing pre-filled, nothing pretended. Every number in
 * the app grows from what the user logs, buys, cooks and plans.
 */
export const EMPTY_STATE = {
  schemaVersion: STATE_VERSION,
  onboarded: false,
  /** meal_planning · shopping_budget · nutrition · household · everything */
  productMode: 'meal_planning',
  entryGoal: 'plan', // plan · shop · pantry · budget — derived from product mode
  /** AdvancedPanel views shown initially; null = use mode default */
  advancedToolsVisible: null,
  /**
   * Progressive disclosure: optional tool ids the user has added.
   * Empty = core loop only (plan → list → shop → pantry → cook).
   *
   * The assistant is not in here — it is not a secondary tool. See the note on
   * DEFAULT_ENABLED_TOOLS in data/optionalTools.js.
   */
  enabledTools: [],
  starterRecipeIds: [],
  dismissedSetupSteps: [],
  welcomeDismissed: false,
  installPromptDismissed: false,
  /**
   * Soft stage-2 setup: diets / weekly budget not collected at first open.
   * Cleared when filled or dismissed so planning is never blocked.
   */
  usefulSetupPending: false,
  theme: 'system', // follow the phone; see lib/theme.js
  accent: 'mono',
  name: '',
  day: todayStamp(),
  /* goals — what you're aiming at, and how you want to eat */
  goal: 'maintain',
  diets: [], // dietary pattern ids: keto, vegan, gluten-free…
  body: { sex: 'unspecified', age: null, heightCm: null, weightKg: null, activity: 'light' },
  maintenanceKcal: 0, // typed in when body stats aren't given
  targetMode: 'auto', // 'auto' follows the goal; 'custom' is yours to set
  // The questions asked before a restrictive goal, and the answers given:
  // { control, preoccupied, 'unplanned-loss', 'advised-against', pregnancy } → yes | no
  goalScreening: null,
  // A deficit is proposed until it is agreed to: { signature, confirmedAt }
  targetConfirmation: null,
  weeklyKcal: 0, // 0 = seven times the daily target
  /* budget & shopping */
  weeklyBudget: 0,
  monthlyBudget: 0,
  household: 1,
  portionsOverride: 'auto', // 'auto' follows the learned-appetite decision; a number is what the household says
  householdName: '',
  activeMemberId: null,
  members: [], // {id,name,portions,diets,role,permissions,notifications}
  chores: [],
  householdEvents: [],
  householdLedger: [], // unified Plan → Shop → Eat event timeline (see lib/event-ledger.js); recent events kept detailed
  ledgerArchive: [], // compaction summaries of older ledger events — counts and windows, never silently dropped
  shoppingList: [], // {id,name,emoji,aisle,store,qty,price,checked,note,priority,assigneeId}
  favouriteShopping: [], // saved products {name,emoji,aisle,qty,price,note}
  shops: [], // recorded trips {id,date,store,total,items[]}
  shoppingPreferences: { offlineMode: false, largeTouch: false }, // local shopping controls; list data remains local-first
  shoppingMeta: { lastChangedAt: 0, lastChangedBy: '' }, // shared-list freshness, not a second source of truth
  aisleMemory: {}, // name → the aisle you filed it under
  storeRoutes: {}, // store → the aisle order you actually walked
  offers: [], // vouchers and deals you told it about
  coupons: [], // coupon/rewards vault — manual + photo-OCR draft (no feed, never invented)
  aliasMemory: {}, // scan/pantry corrections: 'tomatos' → 'tomatoes' — makes entity resolution learn
  predictionCorrections: [], // user-corrected predictions: household truth + inference error signals
  predictionSnapshots: [], // prospective predictions resolved against later household outcomes
  quantityOverrides: [], // explicit quantity-override events: predictionId, original vs overridden qty (see prediction-evidence.js)
  basketPredictions: [], // basket-cost predictions FROZEN when the list is generated/repriced — copied to shops at checkout (see prediction-evidence.js)
  autopilotOutcomes: [], // whether recommended actions were completed
  adventureCompleted: {}, // claimed weekly kitchen adventure missions
  planSimulations: [], // saved multi-objective planning scenarios
  weekTemplates: [], // named week plans: {id,name,createdAt,days[7 Mon-first]{breakfast,lunch,dinner recipe ids},mealCount}
  priceAlerts: [], // item price targets checked against recorded shops
  priceAlertConfig: { risePct: 15, bargainPct: 15, overrides: {} }, // receipt-only rise/bargain thresholds, 15% default, per-item tunable
  waste: [], // what you threw away, and what it cost
  /* kitchen */
  pantry: [], // {id,name,emoji,cat,location,qty,unit,quantityMin,quantityMax,opened,purchaseDate,expiry,expiryEstimated,low,confidence,amountConfidence,purchaseSource,cost,expectedConsumptionRate,plannedMealAllocations}
  pantryConflicts: [], // quantity/source conflicts awaiting a household decision
  listConflicts: [], // rows a shared list changed differently on two devices, awaiting a pick
  planConflicts: [], // plan slots changed differently on two devices, awaiting a pick
  pantryEvents: [], // purchase, confirmation and recipe-consumption evidence
  leftovers: [], // first-class cooked portions with storage and planned reuse lifecycle
  lastPantryEvent: null,
  // Cooking consumes the pantry it used by default — the closed loop depends
  // on it (consume → leftovers → next plan). A household can still turn it
  // off in the pantry; loopHealth then says so on Home rather than drifting
  // silently.
  autoUsePantry: true,
  plan: {}, // { 'YYYY-MM-DD': {breakfast,lunch,dinner} }
  planServings: {}, // { 'YYYY-MM-DD': { [slot]: number } } — portions for one meal, e.g. guests on Friday; falls back to the household count when unset
  lockedMeals: {}, // { 'YYYY-MM-DD|slot': recipeId } — "keep this meal, change the rest"; survives regeneration, recovery and reload
  mealPlanEvents: [], // {id,date,slot,plannedRecipeId,actualRecipeId,status,reason,at}
  calendarBusy: [], // [{date,source,importedAt}] imported from a connected calendar
  myRecipes: [], // dishes you generated, imported or were sent
  favourites: [], // recipe ids
  tasteRatings: {}, // recipe id -> nope | like | love
  preferenceEvents: [], // eating/cooking outcomes used for multidimensional household learning
  recipeCollections: [], // {id,name,recipeIds[],createdAt}
  // Folders are the other half of organising: a recipe is in at most one, and
  // the assignment lives on the folder itself. See lib/recipe-folders.js.
  recipeFolders: [], // {id,name,recipeIds[],createdAt}
  recipeRatings: {}, // recipe id -> personal 1–5 score
  recipeNotes: {}, // recipe id -> the cook's own note ("less chilli")
  cooked: [], // [{recipeId, date}]
  cookingTimeHistory: [], // {id,recipeId,date,estimatedMins,actualMins}
  cookProgress: null, // {recipeId, step} — where the cook left off; exiting mid-recipe keeps it, finishing clears it
  /* health — every reading is one you took */
  measurements: [], // {id, key, value, date}
  vitals: [], // {id, key, values:{}, date, note}
  sleep: [], // {id, date, hours, quality, note}
  stress: [], // {id, date, level, note}
  cycles: [], // {id, start, end, flow, symptoms[]}
  trackCycle: false, // asked at setup, and yours to change whenever
  healthVaultEnabled: false,
  // Under-18 setup asks separately about what leaves the device; this is that
  // answer, and null until it has actually been given.
  youthConsent: null, // {acceptedAt, productInsights, healthSharing}
  photos: [], // {id, date, thumb, note} — small, capped, local-first and syncable
  /* exercise */
  workouts: [], // {id, date, type, minutes, intensity, kcal, ...}
  countExerciseKcal: false, // eating back an estimate is a choice
  /* advanced: things you imported or measured elsewhere */
  bloods: [], // {id, date, values:{}, lab, note} — typed from your own report
  glucose: [], // {date, time, value} — imported from a CGM export
  fast: null, // a running fast you started: {startedAt, plan, hours}
  fastPlan: '16-8', // the window you named, if you named one
  /* how you want to be treated: hard lines, soft preferences, and units */
  allergies: [], // hard: a recipe naming one is never offered
  intolerances: [], // soft: flagged, because the amount is the point
  religious: [], // hard: rules you keep
  cuisines: [], // the ones you'd rather cook
  equipment: [], // owned appliances: air-fryer, slow-cooker — recipes needing kit you don't own are skipped
  awayKitchenProfile: { name: '', equipment: [] },
  activeKitchenProfile: null,
  skill: 'confident',
  timeBudget: 'normal',
  units: {}, // only what you changed; the rest follow DEFAULT_UNITS
  widgets: null, // null = the default Home layout
  // What you're here for: plan-shop · reduce-waste · consistency · nutrition ·
  // household. Empty shows every module. Hiding one hides its screens only —
  // nothing below this line is ever filtered by it.
  modes: [],
  /* reminders — none until you make one */
  reminders: [], // {id, kind, label, times[], days[], on, snoozeUntil}
  placeReminders: [], // foreground-only geofences: {id,label,latitude,longitude,radius,on}
  reminderDone: {}, // 'YYYY-MM-DD|id|HH:MM' → true, so a firing is ticked once
  lastSeenAt: 0, // when the app was last open, for catching you up
  /* skip reasons — reflections the household confirmed still apply, read by
     the planner (skip-preferences.js). The SRS deck that used to write these
     is gone; the key stays so a restored backup's confirmed reasons still
     steer plans, and so reflectSkipReason has a home. */
  skipReasonProfile: {}, // reasonId -> {applies, changed, lastAt, lastStillApplies}
  /* food diary */
  log: {}, // { 'YYYY-MM-DD': entry[] }
  favouriteFoods: [],
  customFoods: [],
  mealTemplates: [],
  targets: DEFAULT_TARGETS,
  water: 0,
  waterExtraMl: 0,
};
