/**
 * Pantry-derived shopping helpers: expiry buckets, waste cost, restock and
 * staple-cadence suggestions, all read from the household's own history.
 * Split out of shopping.js to stay inside the 500-line module boundary;
 * shopping.js re-exports it so callers keep one import.
 */

import { dayStamp } from './kitchen-dates.js';
import { shoppingNameKey } from './shopping-names.js';

const key = shoppingNameKey;
const round2 = (n) => Math.round(n * 100) / 100;
/* ---------- Pantry: what's going off, what ran out ---------- */

export const EXPIRY_BUCKETS = [
  { id: 'gone', label: 'Past its date', within: -1 },
  { id: 'today', label: 'Today or tomorrow', within: 1 },
  { id: 'soon', label: 'Within three days', within: 3 },
  { id: 'week', label: 'This week', within: 7 },
];

/** Pantry items grouped by how urgent they are, soonest first. */
export const expiryBuckets = (pantry = [], daysUntil) => {
  const dated = pantry.filter((p) => p.expiry).map((p) => ({ item: p, days: daysUntil(p.expiry) }));
  return EXPIRY_BUCKETS
    .map((bucket, i) => {
      const from = i === 0 ? -Infinity : EXPIRY_BUCKETS[i - 1].within;
      return {
        ...bucket,
        items: dated
          .filter((d) => d.days > from && d.days <= bucket.within)
          .sort((a, b) => a.days - b.days),
      };
    })
    .filter((b) => b.items.length);
};

/** What throwing food away has cost you, from the items you binned. */
export const wasteSummary = (waste = []) => ({
  count: waste.length,
  cost: round2(waste.reduce((sum, w) => sum + (Number(w.cost) || 0), 0)),
  worst: [...waste].sort((a, b) => (b.cost || 0) - (a.cost || 0))[0] || null,
});

/**
 * Things you buy again and again but haven't got in — read off your own
 * receipts, never a generic "people also buy" list.
 * Pantry truth: probably_available and confirmed_sufficient count as have;
 * running_low / unknown / confirmed_insufficient do not suppress the suggestion.
 */
export const restockSuggestions = (shops = [], pantry = [], list = [], limit = 6) => {
  const pantryCovered = new Set(
    pantry
      .filter((row) => {
        const c = String(row.confidence || "definite").toLowerCase();
        if (c === "unknown") return false;
        if (row.low) return false;
        // Probable counts; definite counts even when the amount wasn't recorded.
        return true;
      })
      .map((p) => key(p.name)),
  );
  const have = new Set([...pantryCovered, ...list.map((i) => key(i.name))]);
  const counts = new Map();
  for (const shop of shops) {
    for (const item of shop.items || []) {
      const k = key(item.name);
      if (have.has(k)) continue;
      const found = counts.get(k) || { name: item.name, emoji: item.emoji, times: 0, last: '' };
      found.times += 1;
      // An undated shop still counts as a purchase but cannot say when.
      const when = typeof shop.date === 'string' ? shop.date : '';
      found.last = when > found.last ? when : found.last;
      counts.set(k, found);
    }
  }
  return [...counts.values()]
    .filter((c) => c.times >= 2)
    .sort((a, b) => b.times - a.times || String(b.last).localeCompare(String(a.last)))
    .slice(0, limit);
};

/* ---------- Recurring staples ---------- */

/**
 * Staples you buy on a rhythm, read off your own shop history. An item counts
 * as a staple when bought at least three times; its cadence is the average gap
 * between the most recent three purchases. `dueNow` means you're within 20%
 * of the cadence (a short heads-up before you run out) and it isn't in the
 * pantry or on the list.
 */
export const recurringStaples = (shops = [], pantry = [], list = [], { today = '' } = {}) => {
  const purchases = new Map(); // key -> [{date}]
  for (const shop of [...shops].filter((s) => typeof s?.date === 'string' && s.date).sort((a, b) => a.date.localeCompare(b.date))) {
    for (const item of shop.items || []) {
      const k = key(item.name);
      if (!k) continue;
      if (!purchases.has(k)) purchases.set(k, { name: item.name, emoji: item.emoji, dates: [] });
      purchases.get(k).dates.push(shop.date);
    }
  }
  const have = new Set([
    ...pantry.map((p) => key(p.name)),
    ...list.map((i) => key(i.name)),
  ]);
  const gapDays = (dates) => {
    const recent = dates.slice(-3);
    if (recent.length < 2) return null;
    const gaps = recent.slice(1).map((date, i) =>
      Math.round((new Date(`${date}T12:00:00`) - new Date(`${recent[i]}T12:00:00`)) / 86400000));
    return Math.max(1, Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length));
  };
  const todayKey = today || (typeof dayStamp === 'function' ? dayStamp() : '');
  const out = [];
  for (const row of purchases.values()) {
    if (row.dates.length < 3 || have.has(key(row.name))) continue;
    const last = row.dates[row.dates.length - 1];
    const cadence = gapDays(row.dates);
    if (cadence === null) continue;
    const since = todayKey
      ? Math.round((new Date(`${todayKey}T12:00:00`) - new Date(`${last}T12:00:00`)) / 86400000)
      : null;
    out.push({
      name: row.name,
      emoji: row.emoji,
      times: row.dates.length,
      lastBought: last,
      cadence,
      since: since ?? null,
      dueNow: since !== null && since >= cadence * 0.8,
    });
  }
  return out.sort((a, b) => Number(b.dueNow) - Number(a.dueNow) || (a.since ?? 0) - (b.since ?? 0));
};
