/**
 * Pantry freshness rules: how long food keeps after buying, opening and
 * freezing, and the honest per-row read (freshnessOf) built on them.
 * Split out of kitchen.js to stay inside the 500-line module boundary;
 * kitchen.js re-exports it so callers keep one import.
 */

import { DAY_MS, dayStamp } from './kitchen-dates.js';
/* ---------- Freshness: bought / opened / frozen ---------- */

/** Days since an item was bought (null when no date was recorded). */
export const daysSince = (stamp, today = dayStamp()) =>
  /^\d{4}-\d{2}-\d{2}$/.test(stamp || '') ? Math.max(0, Math.round((new Date(`${today}T12:00:00`) - new Date(`${stamp}T12:00:00`)) / DAY_MS)) : null;

/** How long an item has been open — the clock that matters for freshness. */
export const openAge = (item, today = dayStamp()) => daysSince(item?.openedDate, today);

export const purchaseAge = (item, today = dayStamp()) => daysSince(item?.purchaseDate || item?.addedAt, today);

/**
 * How long an item stays good once opened, per category — an everyday rule of
 * thumb (milk ~5 days, opened sauce ~3 weeks), stated as such, never as a
 * hard food-safety claim.
 */
export const OPENED_DAYS = {
  'Dairy & eggs': 5,
  Fresh: 4,
  Meat: 2,
  Fish: 2,
  'Tins & jars': 21,
  'Sauces & oils': 21,
  'Baking & dry': 60,
  Leftovers: 3,
  Drinks: 7,
  'Herbs & spices': 90,
};

export const OPENED_LABEL = {
  'Dairy & eggs': '5 days',
  Fresh: '4 days',
  Meat: '2 days',
  Fish: '2 days',
  'Tins & jars': '3 weeks',
  'Sauces & oils': '3 weeks',
  'Baking & dry': '2 months',
  Leftovers: '3 days',
  Drinks: '1 week',
  'Herbs & spices': '3 months',
};

/** Human wording for the frozen quality windows, matched to FROZEN_DAYS. */
export const FROZEN_LABEL = {
  Meat: '3 months',
  Fish: '3 months',
  Fresh: '4 months',
  Bread: '2 months',
  'Baking & dry': '6 months',
  Leftovers: '2 months',
  'Dairy & eggs': '2 months',
  Drinks: '3 months',
  'Herbs & spices': '6 months',
};

/** How long frozen food keeps its quality, per category. */
export const FROZEN_DAYS = {
  Meat: 90,
  Fish: 90,
  Fresh: 120,
  Bread: 60,
  'Tins & jars': null, // not frozen
  'Baking & dry': 180,
  Leftovers: 60,
  'Dairy & eggs': 60,
  Drinks: 90,
  'Herbs & spices': 180,
};

export const freezerDays = (item, today = dayStamp()) =>
  item?.location === 'Freezer' ? daysSince(item?.frozenAt || item?.purchaseDate || item?.addedAt, today) : null;

/**
 * An honest freshness read for one row: what we know, and whether it says
 * "fine", "getting old" or "past it". Never a food-safety claim — a date the
 * user didn't record is reported as unknown, not assumed.
 */
export const freshnessOf = (item, today = dayStamp()) => {
  const frozen = freezerDays(item, today);
  if (frozen !== null) {
    const limit = item?.cat in FROZEN_DAYS ? FROZEN_DAYS[item.cat] : 90;
    if (limit === null) return { kind: 'not-frozen', label: 'Not usually frozen — move to the fridge.' };
    const left = limit - frozen;
    return {
      kind: left < 0 ? 'past' : left <= 14 ? 'soon' : 'fine',
      label: left < 0
        ? `Frozen ${frozen} days — past the ${FROZEN_LABEL[item?.cat] || '3 months'} rule of thumb.`
        : `Frozen ${frozen} days · about ${left} days of quality left.`,
    };
  }
  const opened = openAge(item, today);
  if (opened !== null) {
    const limit = OPENED_DAYS[item?.cat] ?? 7;
    const left = limit - opened;
    return {
      kind: left < 0 ? 'past' : left <= 1 ? 'soon' : 'fine',
      label: left < 0
        ? `Opened ${opened} days ago — past the ~${OPENED_LABEL[item?.cat] || '1 week'} rule of thumb.`
        : opened === 0
          ? 'Opened today.'
          : `Opened ${opened} days ago · about ${left} day${left === 1 ? '' : 's'} left.`,
    };
  }
  const bought = purchaseAge(item, today);
  if (bought === null) return { kind: 'unknown', label: 'No date recorded.' };
  return bought === 0
    ? { kind: 'fine', label: 'Bought today.' }
    : { kind: 'fine', label: `Bought ${bought} day${bought === 1 ? '' : 's'} ago.` };
};
