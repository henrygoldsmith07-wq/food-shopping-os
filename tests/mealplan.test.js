import { describe, it, expect } from 'vitest';
import {
  applyEntries, batchGroups, clearDates, copyMealTo, coveredByLeftovers, daysInMonth,
  leftoverEntry, leftoverPortions, mealPlanIcs, monthDates, monthGrid, monthLabel, moveMeal,
  planDishes, planEntries, planStats, shiftMonth, shiftWeek, shoppingForPlan, weekOffset,
} from '../src/lib/mealplan.js';
import { inMonth, monthOf, peakNow, seasonalHits, seasonScore } from '../src/data/seasons.js';
import { weekDates } from '../src/lib/kitchen.js';
import { byId } from '../src/data/recipes.js';

const CURRY = 'chickpea-curry';
const SALMON = 'salmon-teriyaki';
const TRAYBAKE = 'chicken-traybake';

const plan = {
  '2026-07-06': { breakfast: 'protein-pancakes', dinner: CURRY },
  '2026-07-08': { dinner: CURRY },
  '2026-07-10': { dinner: SALMON },
};
const week = weekDates('2026-07-06');

describe('the calendar', () => {
  it('knows how long a month is and names it', () => {
    expect(daysInMonth('2026-07-15')).toBe(31);
    expect(daysInMonth('2026-02-01')).toBe(28);
    expect(daysInMonth('2028-02-01')).toBe(29); // leap year
    expect(monthLabel('2026-07-15')).toBe('July 2026');
    expect(monthDates('2026-07-15')).toHaveLength(31);
    expect(monthDates('2026-07-15')[0]).toBe('2026-07-01');
  });

  it('lays a month out as whole Monday-first weeks', () => {
    const cells = monthGrid('2026-07-15');
    expect(cells.length % 7).toBe(0);
    // Every day of the month is in there, and only July is marked in-month.
    const inside = cells.filter((c) => c.inMonth).map((c) => c.date);
    expect(inside).toEqual(monthDates('2026-07-15'));
    expect(cells.filter((c) => !c.inMonth).every((c) => !c.date.startsWith('2026-07'))).toBe(true);
  });

  it('steps a week or a month at a time, and back', () => {
    expect(shiftWeek('2026-07-08', 1)).toBe('2026-07-13');
    expect(shiftWeek('2026-07-08', -1)).toBe('2026-06-29');
    expect(shiftMonth('2026-07-08', 1)).toBe('2026-08-01');
    expect(shiftMonth('2026-01-08', -1)).toBe('2025-12-01');
    expect(shiftMonth(shiftMonth('2026-07-08', 3), -3)).toBe('2026-07-01');
  });

  it('finds the week containing a focused date', () => {
    expect(weekOffset('2026-08-02', '2026-08-03')).toBe(1);
    expect(weekOffset('2026-08-03', '2026-08-02')).toBe(-1);
  });
});

describe('reading a plan', () => {
  it('lists what is planned, in calendar and meal order', () => {
    const entries = planEntries(plan, week);
    expect(entries.map((e) => `${e.date} ${e.slot}`)).toEqual([
      '2026-07-06 breakfast', '2026-07-06 dinner', '2026-07-08 dinner', '2026-07-10 dinner',
    ]);
    expect(entries[0].recipe.name).toBe('Banana Protein Pancakes');
  });

  it('groups the distinct dishes, most-used first', () => {
    const dishes = planDishes(plan, week);
    expect(dishes[0].recipe.id).toBe(CURRY);
    expect(dishes[0].slots).toHaveLength(2);
    expect(dishes).toHaveLength(3);
  });

  it('costs the range and averages calories over the days you planned', () => {
    const stats = planStats(plan, week, { people: 2 });
    const curry = byId(CURRY);
    expect(stats.meals).toBe(4);
    expect(stats.cost).toBeCloseTo(
      (byId('protein-pancakes').costPerServing + curry.costPerServing * 2 + byId(SALMON).costPerServing) * 2,
      2,
    );
    expect(stats.daysPlanned).toBe(3);
    expect(stats.emptyDays).toBe(4);
    expect(stats.kcalPerDay).toBe(Math.round(stats.kcal / 3));
    expect(planStats({}, week).meals).toBe(0);
  });

  it('exports the selected plan range as calendar events', () => {
    const { text, events } = mealPlanIcs(plan, week, { now: new Date('2026-07-01T09:00:00Z') });
    expect(events).toBe(4);
    expect(text).toContain('BEGIN:VCALENDAR');
    expect(text).toContain('PRODID:-//Le Studio//Forq//EN');
    // Cook start = eat time minus prep (pancakes 15m → 07:45; curry 25m → 18:05)
    expect(text).toContain('DTSTART;TZID=Europe/London:20260706T074500');
    expect(text).toContain('DTEND;TZID=Europe/London:20260706T080000');
    expect(text).toContain('SUMMARY:Cook: Banana Protein Pancakes');
    expect(text).toContain('DTSTART;TZID=Europe/London:20260706T180500');
    expect(text).toContain('DTEND;TZID=Europe/London:20260706T183000');
    expect(text).toContain('SUMMARY:Cook: Coconut Chickpea Curry');
    expect(text).toContain('CATEGORIES:meal,forq,le-studio');
    expect(text).not.toContain('20260713');
  });

  it('escapes calendar punctuation and exports an empty calendar safely', () => {
    const custom = {
      '2026-07-06': { dinner: CURRY },
    };
    const { text } = mealPlanIcs(custom, week, { calendarName: 'Meals, week; one' });
    expect(text).toContain('X-WR-CALNAME:Meals\\, week\\; one');
    expect(mealPlanIcs({}, week).events).toBe(0);
  });

  it('writes the description line break as one ICS newline, not a literal backslash-n', () => {
    const { text } = mealPlanIcs({ '2026-07-06': { dinner: CURRY } }, week, { now: new Date('2026-07-01T09:00:00Z') });
    const description = text.split('\r\n').find((line) => line.startsWith('DESCRIPTION:'));
    expect(description).toContain('protein\\nOpen in Forq plan for 2026-07-06');
    expect(description).not.toContain('\\\\n');
  });
});

describe('moving a meal', () => {
  it('moves it to an empty slot', () => {
    const next = moveMeal(plan, { date: '2026-07-10', slot: 'dinner' }, { date: '2026-07-09', slot: 'lunch' });
    expect(next['2026-07-09'].lunch).toBe(SALMON);
    expect(next['2026-07-10']).toBeUndefined(); // the day empties out entirely
    expect(plan['2026-07-10'].dinner).toBe(SALMON); // the original is untouched
  });

  it('swaps when the target is taken, so nothing is lost', () => {
    const next = moveMeal(plan, { date: '2026-07-08', slot: 'dinner' }, { date: '2026-07-10', slot: 'dinner' });
    expect(next['2026-07-10'].dinner).toBe(CURRY);
    expect(next['2026-07-08'].dinner).toBe(SALMON);
  });

  it('does nothing when there is nothing to move, or the slot is its own target', () => {
    const empty = { date: '2026-07-07', slot: 'dinner' };
    expect(moveMeal(plan, empty, { date: '2026-07-09', slot: 'dinner' })).toBe(plan);
    expect(moveMeal(plan, { date: '2026-07-08', slot: 'dinner' }, { date: '2026-07-08', slot: 'dinner' })).toBe(plan);
    expect(moveMeal(plan, null, empty)).toBe(plan);
  });

  it('copies, applies a generated run and clears a range', () => {
    const copied = copyMealTo(plan, { date: '2026-07-08', slot: 'dinner' }, { date: '2026-07-09', slot: 'lunch' });
    expect(copied['2026-07-09'].lunch).toBe(CURRY);
    expect(copied['2026-07-08'].dinner).toBe(CURRY); // still there — a copy, not a move

    const applied = applyEntries({}, [
      { date: '2026-07-06', slot: 'dinner', recipeId: TRAYBAKE },
      { date: '2026-07-07', slot: 'dinner', recipeId: null }, // a gap in the run is skipped
    ]);
    expect(applied).toEqual({ '2026-07-06': { dinner: TRAYBAKE } });

    expect(clearDates(plan, week)).toEqual({});
    expect(Object.keys(clearDates(plan, ['2026-07-08']))).toEqual(['2026-07-06', '2026-07-10']);
  });
});

describe('leftovers', () => {
  const curry = byId(CURRY);
  const fridge = [
    { id: 'p1', ...leftoverEntry(curry, 2, '2026-07-06') },
    { id: 'p2', name: 'Milk', cat: 'Fresh' },
  ];

  it('dates a portion and keeps it out of the invented-data business', () => {
    const item = leftoverEntry(curry, 2, '2026-07-06');
    expect(item.recipeId).toBe(CURRY);
    expect(item.portions).toBe(2);
    expect(item.expiry).toBe('2026-07-09');
    expect(item.cost).toBe(0);
    expect(item.cat).toBe('Leftovers');
  });

  it('counts what is in the fridge by dish', () => {
    expect(leftoverPortions(fridge).get(CURRY)).toBe(2);
    expect(leftoverPortions(fridge).get(SALMON)).toBeUndefined();
    expect(leftoverPortions([]).size).toBe(0);
  });

  it('covers planned meals in calendar order until the portions run out', () => {
    const busy = { ...plan, '2026-07-09': { dinner: CURRY } }; // three curries, two portions
    const covered = coveredByLeftovers(busy, week, fridge);
    expect(covered.map((e) => e.date)).toEqual(['2026-07-06', '2026-07-08']);
  });

  it('only treats leftovers as a full meal when they cover the household', () => {
    const oneDinner = { '2026-07-06': { dinner: CURRY } };
    expect(coveredByLeftovers(oneDinner, week, fridge, { people: 2 })).toHaveLength(1);
    expect(coveredByLeftovers(oneDinner, week, fridge, { people: 3 })).toHaveLength(0);
  });

  it('does not use leftovers after their safe date', () => {
    const afterExpiry = { '2026-07-10': { dinner: CURRY } };
    expect(coveredByLeftovers(afterExpiry, week, fridge)).toHaveLength(0);
    expect(shoppingForPlan(afterExpiry, week, { pantry: fridge }).some((item) => item.fromRecipe === curry.name)).toBe(true);
  });

  it('keeps a covered dish off the shopping list', () => {
    const withLeftovers = shoppingForPlan(plan, week, { pantry: fridge });
    // Both curry slots are covered by the two portions, so nothing for it is bought.
    expect(withLeftovers.some((i) => i.fromRecipe === curry.name)).toBe(false);
    expect(withLeftovers.some((i) => i.fromRecipe === byId(SALMON).name)).toBe(true);

    const without = shoppingForPlan(plan, week, { pantry: [] });
    expect(without.some((i) => i.fromRecipe === curry.name)).toBe(true);
  });

  it('still shops for what the pantry does not hold', () => {
    const items = shoppingForPlan({ '2026-07-06': { dinner: SALMON } }, week, {
      pantry: [{ name: 'Sushi rice' }, { name: 'Soy sauce' }],
    });
    expect(items.some((i) => i.name === 'Sushi rice')).toBe(false);
    expect(items.some((i) => i.name === 'Salmon fillets')).toBe(true);
  });

  it('does not re-buy an ingredient that the pantry holds under an alias', () => {
    const items = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, week, {
      pantry: [{ name: 'tin tomatoes', qty: '1 tin', confidence: 'definite' }],
    });
    expect(items.some((i) => i.name === 'Chopped tomatoes')).toBe(false);
  });
});

describe('batch cooking', () => {
  it('spots a dish planned more than once and says when to cook it', () => {
    const groups = batchGroups(plan, week, { people: 2 });
    expect(groups).toHaveLength(1);
    const [curry] = groups;
    expect(curry.recipe.id).toBe(CURRY);
    expect(curry.cookOn).toBe('2026-07-06');
    expect(curry.covers.map((c) => c.date)).toEqual(['2026-07-08']);
    expect(curry.portions).toBe(4);
    expect(curry.batches).toBe(1); // the curry serves four
    expect(curry.saves).toBeGreaterThan(0);
  });

  it('asks for a second batch when the portions outgrow the recipe', () => {
    const feast = {
      '2026-07-06': { dinner: CURRY }, '2026-07-07': { dinner: CURRY }, '2026-07-08': { dinner: CURRY },
    };
    expect(batchGroups(feast, week, { people: 3 })[0].batches).toBe(3); // 9 portions of a 4-serving dish
  });

  it('has nothing to say about a week of different dishes', () => {
    expect(batchGroups({ '2026-07-06': { dinner: CURRY }, '2026-07-07': { dinner: SALMON } }, week)).toEqual([]);
  });
});

describe('the growing calendar', () => {
  it('reads a month off a date and wraps the winter crops', () => {
    expect(monthOf('2026-07-15')).toBe(7);
    const leeks = { from: 9, to: 4 };
    expect(inMonth(leeks, 12)).toBe(true);
    expect(inMonth(leeks, 1)).toBe(true);
    expect(inMonth(leeks, 6)).toBe(false);
    expect(inMonth({ from: 4, to: 6 }, 5)).toBe(true);
    expect(inMonth({ from: 4, to: 6 }, 7)).toBe(false);
  });

  it('scores a dish on what is actually in it', () => {
    const curry = byId(CURRY);
    // Tomatoes and spinach are summer crops; in December only its onion is.
    expect(seasonalHits(curry, 6)).toEqual(expect.arrayContaining(['Tomatoes', 'Spinach']));
    expect(seasonalHits(curry, 12)).toEqual(['Onions']);
    expect(seasonScore(curry, 6)).toBeGreaterThan(seasonScore(curry, 12));
    expect(seasonScore({ ingredients: [] }, 6)).toBe(0);
  });

  it('has something to recommend in every month', () => {
    for (let m = 1; m <= 12; m += 1) expect(peakNow(m).length, `month ${m}`).toBeGreaterThan(2);
  });
});

describe('the shopping list for a plan', () => {
  const WEEK = ['2026-07-06', '2026-07-07'];

  it('lists an alias-equivalent ingredient once with the summed requirement and both meals as provenance', () => {
    // The curry writes "Onion", the risotto writes "White onion" — the same
    // food. The list must carry ONE row totalling both scaled needs, not two
    // rows each claiming the full requirement.
    const twoOnionMeals = {
      '2026-07-06': { dinner: CURRY },
      '2026-07-07': { dinner: 'mushroom-risotto' },
    };
    const rows = shoppingForPlan(twoOnionMeals, WEEK, { pantry: [], people: 5, today: '2026-07-06' });
    const onionRows = rows.filter((r) => /onion/i.test(r.name));
    expect(onionRows).toHaveLength(1);
    const row = onionRows[0];
    // Curry scales 1 × 5/4 → 1.25, risotto 1 × 5/3 → 1.67 — one row
    // carrying the whole requirement, rounded up to whole onions to buy.
    expect(row.qty).toBe('3');
    expect(row.requiredQty).toBe('2.92');
    expect(row.sourceRecipes).toEqual(expect.arrayContaining(['Coconut Chickpea Curry', 'Garlic Mushroom Risotto']));
  });

  it('deducts pantry stock across spellings and buys only the shortfall', () => {
    const twoOnionMeals = {
      '2026-07-06': { dinner: CURRY },
      '2026-07-07': { dinner: 'mushroom-risotto' },
    };
    // One onion already on the shelf — the same canonical food.
    const rows = shoppingForPlan(twoOnionMeals, WEEK, {
      pantry: [{ id: 'p1', name: 'Onion', qty: '1' }],
      people: 5, today: '2026-07-06',
    });
    const onionRows = rows.filter((r) => /onion/i.test(r.name));
    expect(onionRows).toHaveLength(1);
    expect(onionRows[0].qty).toBe('2');
    expect(onionRows[0].requiredQty).toBe('2.92');
    expect(onionRows[0].explanation).toBeTruthy();
  });

  it('never folds a different food into one purchase just because the name is similar', () => {
    // A generic "Noodles" is egg-noodle nests in the recipe book, not rice
    // noodles. Merging them would let one ingredient's pantry stock silence
    // a purchase the household genuinely needs.
    const rows = shoppingForPlan({ '2026-07-06': { dinner: 'tofu-stirfry' } }, WEEK, {
      pantry: [{ id: 'p1', name: 'Rice noodles', qty: '2 nests' }],
      people: 2, today: '2026-07-06',
    });
    const noodles = rows.filter((r) => /noodle/i.test(r.name));
    expect(noodles).toHaveLength(1);
    // Still asked for at full need: the pantry's rice noodles are not egg
    // nests, so nothing was deducted against this row.
    expect(noodles[0].requiredQty).toBe('2 nests');
    expect(noodles[0].qty).toBe('2 nests');
  });
});

describe('per-slot servings', () => {
  const WEEK = ['2026-07-06', '2026-07-07'];
  it('scales one meal above the household count without touching the rest', () => {
    // Guests on Monday: the curry buys for 6, not for the household's 2.
    const guests = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, WEEK, {
      pantry: [], people: 2, today: '2026-07-06',
      servings: { '2026-07-06': { dinner: 6 } },
    });
    const usual = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, WEEK, {
      pantry: [], people: 2, today: '2026-07-06',
    });
    const guestOnion = guests.find((r) => /onion/i.test(r.name));
    const usualOnion = usual.find((r) => /onion/i.test(r.name));
    expect(usualOnion.requiredQty).toBe('0.5');   // 1 x 2/4
    expect(guestOnion.requiredQty).toBe('1.5');   // 1 x 6/4
  });

  it('keeps the household count for meals with no override', () => {
    // Monday dinner for 6 (guests), Tuesday dinner for the usual 2: the
    // merged onion row carries 1.5 + 0.67, not 6-everywhere arithmetic.
    const rows = shoppingForPlan({
      '2026-07-06': { dinner: CURRY },
      '2026-07-07': { dinner: 'mushroom-risotto' },
    }, WEEK, {
      pantry: [], people: 2, today: '2026-07-06',
      servings: { '2026-07-06': { dinner: 6 } },
    });
    const onion = rows.find((r) => /onion/i.test(r.name));
    expect(onion.requiredQty).toBe('2.17');
    expect(onion.sourceRecipes).toEqual(expect.arrayContaining(['Coconut Chickpea Curry', 'Garlic Mushroom Risotto']));
  });

  it('lets leftovers cover the usual count but not a bigger one', () => {
    // 3 saved curry portions cover the household's 2 whole; bumped to 6,
    // fresh portions still have to be bought.
    const fridge = [leftoverEntry(byId(CURRY), 3, '2026-07-06')];
    const covered = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, WEEK, {
      pantry: fridge, people: 2, today: '2026-07-06',
    });
    expect(covered.some((r) => r.fromRecipe === byId(CURRY).name)).toBe(false);
    const bumped = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, WEEK, {
      pantry: fridge, people: 2, today: '2026-07-06',
      servings: { '2026-07-06': { dinner: 6 } },
    });
    expect(bumped.some((r) => r.fromRecipe === byId(CURRY).name)).toBe(true);
  });

  it('ignores override shapes that cannot describe people', () => {
    const rows = shoppingForPlan({ '2026-07-06': { dinner: CURRY } }, WEEK, {
      pantry: [], people: 2, today: '2026-07-06',
      servings: { '2026-07-06': { dinner: 0 }, '2026-07-07': { dinner: -3 } },
    });
    const onion = rows.find((r) => /onion/i.test(r.name));
    expect(onion.requiredQty).toBe('0.5');
  });
});
