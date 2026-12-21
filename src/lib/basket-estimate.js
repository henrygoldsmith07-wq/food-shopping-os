/**
 * What the list will cost when not every row has a price yet.
 *
 * A row's own price — typed in, or carried from a receipt — always wins. A row
 * without one borrows the best evidence there is, in this order:
 *
 *   1. what you last paid for it, from a receipt in the last four months —
 *      the one price that is both real and for the shop you actually use,
 *   2. a live shop price from the last check (3 h window),
 *   3. a community observation (Open Prices),
 *   4. the typical price for the pack, moved to your usual shop's price
 *      level (see typical-prices.js and shop-index.js).
 *
 * Nothing here writes to the list. Borrowed prices are shown as what they are
 * ("typical", "Tesco, checked 20 min ago") and summed separately, so the
 * basket can say "£8.40 you've priced + about £21 more" rather than either
 * £8.40 or a single number that hides how much of it is a guess.
 */

import { measureAmount, measureQuantity, packAmount, packsToBuy, typicalPriceFor } from '../data/typical-prices.js';
import { shoppingNameKey } from './shopping-names.js';
import { PRICE_SCALING_MESSAGE, UNIT_SCALING_MESSAGE, countedReceiptScale, isMeasureQuantity, priceScalingIssue } from './price-scaling.js';

/** A receipt older than this says less about today's shelf than a live check. */
const RECEIPT_MAX_AGE_DAYS = 120;

/**
 * The weight on a weighed receipt line, as a pack size ("0.482 kg"), or null.
 *
 * The till prints weighed goods as "0.482 kg @ £1.00/kg" and the receipt
 * parser stores that as qty 0.482 with qtyUnit "kg". A count is always whole,
 * so a fractional qty is a weight even when its unit was lost.
 */
const weighedSize = (line) => {
  const qty = String(line?.qty ?? '').trim();
  const unit = String(line?.qtyUnit || '').trim().toLowerCase();
  if (/^\d+(?:\.\d+)?\s*(?:kg|g|l|ml)$/i.test(qty)) return qty;
  if (!/^\d+(?:\.\d+)?$/.test(qty) || !(Number(qty) > 0)) return null;
  if (unit) return /^(?:kg|g|l|ml)$/.test(unit) ? `${qty} ${unit}` : null;
  return qty.includes('.') ? `${qty} kg` : null;
};

/** A counted line keeps its unit so "2 fillets" is not read as one fillet. */
const countedLine = (line, packSize) => {
  if (packSize) return null;
  const qty = String(line?.qty ?? '').trim();
  const match = qty.match(/^(\d+)(?:\s*([a-z]+))?$/i);
  if (!match || !(Number(match[1]) > 0)) return null;
  const unit = String(match[2] || line?.qtyUnit || '').trim().toLowerCase();
  if (/^(?:kg|g|l|ml)$/.test(unit)) return null;
  return { count: Number(match[1]), unit };
};

/**
 * The last price paid for each item, as one shop listing.
 *
 * A receipt line is a line total: "2 @ £0.45" reads £0.90, which is two tins,
 * not a £0.90 tin. A counted line is divided back to one; a weighed line
 * ("0.482 kg") is kept whole with its weight as the pack size, so the row's
 * own quantity can scale it.
 *
 * @param {Array<{ store?: string, date?: string, items?: Array<{ name: string, price: number|string, qty?: string|number, qtyUnit?: string }> }>} shops
 * @returns {Record<string, { price: number, store: string|null, date: string|null, name: string, packSize: string|null, weighed: boolean }>}
 */
export const receiptPrices = (shops = []) => {
  const out = {};
  const ordered = [...(shops || [])].sort((a, b) => String(a?.date || '').localeCompare(String(b?.date || '')));
  for (const shop of ordered) {
    for (const line of shop?.items || []) {
      const total = Number(line?.price);
      const key = shoppingNameKey(line?.name);
      if (!key || !(total > 0)) continue;
      const packSize = weighedSize(line);
      const counted = countedLine(line, packSize);
      const count = counted?.count || 1;
      const unitPrice = total / Math.max(1, count);
      out[key] = {
        price: round2(unitPrice),
        unitPrice,
        store: shop?.store || null,
        date: shop?.date || null,
        name: String(line.name || ''),
        packSize,
        weighed: Boolean(packSize),
        count: counted?.count || null,
        countUnit: counted?.unit || null,
      };
    }
  }
  return out;
};

const recent = (date, now) => {
  const stamp = Date.parse(date || '');
  return Number.isFinite(stamp) && now - stamp <= RECEIPT_MAX_AGE_DAYS * 86400000;
};

const round2 = (n) => Math.round(n * 100) / 100;

/** Need ÷ weight paid for, only when both measures have the same dimension. */
const weighedScale = (qty, packSize) => {
  const need = measureQuantity(qty);
  const paidFor = measureAmount(packSize);
  return need && paidFor && need.dim === paidFor.dim ? need.amount / paidFor.amount : null;
};

/**
 * The price a row is estimated at, and where that came from.
 *
 * @param {{ name: string, qty?: string, price?: number }} item
 * @param {{ live?: Record<string, any>, observed?: Record<string, any>, receipts?: Record<string, any>, shop?: string|null, now?: number }} [evidence]
 *   live: the live-price cache by shopping-name key; observed: community
 *   observations by the same key; receipts: receiptPrices(app.shops); shop:
 *   the shop to price typical rows at when the row names none
 * @returns {{ price: number|null, source: 'yours'|'receipt'|'live'|'observed'|'typical'|'unpriced', label: string, reason?: string, detail?: string, sources?: string[] } | null}
 */
export const rowEstimate = (item, {
  live = null, observed = null, receipts = null, shop = null, now = Date.now(),
} = {}) => {
  const own = Number(item?.price);
  if (own > 0) return { price: own, source: 'yours', label: 'your price' };
  const key = shoppingNameKey(item?.name);
  const typical = typicalPriceFor(item?.name, item?.qty, { shop: item?.store || shop, now });
  const issueReasons = new Set();
  const issueFor = (listing) => {
    const issue = priceScalingIssue(item?.qty, listing, item?.name, typical);
    if (issue) issueReasons.add(issue);
    return issue;
  };
  // A shop's price is for one listing as the shop sells it — a box of six, a
  // four-tin multipack, one loose lemon — so the row buys as many listings as
  // its quantity needs, not one per item it counts. An incompatible count and
  // weight is not a reason to invent a conversion.
  const packs = (listing) => {
    if (issueFor(listing)) return null;
    const count = packsToBuy(item?.qty, listing, item?.name);
    if (count === null) issueReasons.add('unit-mismatch');
    return count;
  };
  const unavailable = [];
  const paid = key ? receipts?.[key] : null;
  const paidUnitPrice = Number(paid?.unitPrice ?? paid?.price);
  if (paidUnitPrice > 0 && recent(paid.date, now)) {
    // Loose goods are sold by the gram: a kilo of what cost 48p for 482 g
    // is about £1, not three bags. If the row is a count instead, try the
    // next source rather than multiplying a weighed receipt by a count cap.
    const scale = paid.weighed ? weighedScale(item?.qty, paid.packSize) : null;
    const counted = countedReceiptScale(item?.qty, paid, item?.name);
    const countedMismatch = counted === null && Boolean(paid.countUnit || (paid.count && isMeasureQuantity(item?.qty)));
    if (countedMismatch) issueReasons.add('unit-mismatch');
    const count = counted ?? (countedMismatch || issueFor(paid) ? null : (scale ?? packs(paid)));
    if (count > 0) {
      return { price: round2(paidUnitPrice * count), source: 'receipt', label: paid.store ? `you paid at ${paid.store}` : 'you paid' };
    }
    unavailable.push('receipt');
  }
  const best = key ? live?.[key]?.best : null;
  if (best?.price > 0) {
    const count = packs(best);
    if (count > 0) return { price: round2(best.price * count), source: 'live', label: best.retailer ? `${best.retailer}, live` : 'live price' };
    unavailable.push('live');
  }
  const seen = key ? observed?.[key] : null;
  if (seen && !seen.error && seen.price > 0) {
    const count = packs(seen);
    if (count > 0) return { price: round2(seen.price * count), source: 'observed', label: `seen at ${seen.store || 'a shop'}` };
    unavailable.push('observed');
  }
  if (typical) {
    const typicalListing = { packSize: typical.pack, name: item?.name, weighed: Boolean(packAmount(typical.pack)) };
    if (typical.price > 0 && !issueFor(typicalListing)) {
      return { price: typical.price, source: 'typical', label: typical.shop ? `typical at ${typical.shop}, ${typical.pack}` : `typical, ${typical.pack}` };
    }
    unavailable.push('typical');
  }
  if (unavailable.length) {
    const reason = issueReasons.has('unit-mismatch') ? 'unit-mismatch' : 'count-weight';
    return {
      price: null,
      source: 'unpriced',
      label: 'price needs a compatible quantity',
      reason,
      detail: reason === 'unit-mismatch' ? UNIT_SCALING_MESSAGE : PRICE_SCALING_MESSAGE,
      sources: unavailable,
    };
  }
  return null;
};

/**
 * The basket split into what is known and what is estimated.
 *
 * Checked rows are included (a ticked row is still part of the shop); offers
 * are not applied here — the basket projection already takes them off the
 * known part.
 */
export const estimateBasket = (items = [], evidence = {}) => {
  let known = 0;
  let estimated = 0;
  let estimatedCount = 0;
  let unknownCount = 0;
  const sources = { receipt: 0, live: 0, observed: 0, typical: 0 };
  for (const item of items) {
    const estimate = rowEstimate(item, evidence);
    if (!estimate || !(estimate.price > 0)) unknownCount += 1;
    else if (estimate.source === 'yours') known += estimate.price;
    else {
      estimated += estimate.price;
      estimatedCount += 1;
      sources[estimate.source] += 1;
    }
  }
  return {
    known: round2(known),
    estimated: round2(estimated),
    total: round2(known + estimated),
    estimatedCount,
    unknownCount,
    sources,
  };
};

/**
 * The list's running total for the sticky bar and the aisle headings: the same
 * per-row price as estimateBasket (yours first, then live, observed, typical),
 * split into what is already in the trolley and what is still to pick up.
 * `estimated` says whether any of it is borrowed, so the UI can say "about".
 */
export const listTotals = (items = [], evidence = {}) => {
  let total = 0;
  let inTrolley = 0;
  let estimated = false;
  let unpriced = 0;
  let left = 0;
  for (const item of items) {
    const estimate = rowEstimate(item, evidence);
    if (!item?.checked) left += 1;
    if (!estimate || !(estimate.price > 0)) {
      unpriced += 1;
      continue;
    }
    if (estimate.source !== 'yours') estimated = true;
    total += estimate.price;
    if (item?.checked) inTrolley += estimate.price;
  }
  return { total: round2(total), inTrolley: round2(inTrolley), toGo: round2(total - inTrolley), left, unpriced, estimated };
};
