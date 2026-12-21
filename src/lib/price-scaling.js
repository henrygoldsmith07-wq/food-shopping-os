import { COUNT_WORDS, PACKAGE_ROW_UNITS as PURCHASE_UNITS, listingContents, measureAmount, measureQuantity, packageUnitMismatch, typicalPriceFor } from '../data/typical-prices.js';
import { isMeasureUnit as isKnownMeasureUnit, singularUnit } from './measure-parse.js';
const CONTAINER_WORD = /\b(?:tin|can|jar|bottle|loaf|punnets?|bunch|head|bulb|carton|tub|bar|roll|pot|tube|sachet|pouch|block|ball|wrap|tortilla|nest|scoop|cube)\b/i;

export const isMeasureQuantity = (qty) => {
  const match = String(qty || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  return Boolean(match && Number(match[1].replace(',', '.')) > 0 && isKnownMeasureUnit(match[2].trim()));
};

const hasMeasureLabel = (text) => [...String(text || '').matchAll(/(\d+(?:[.,]\d+)?)\s*([a-z]+)/gi)]
  .some((match) => isKnownMeasureUnit(match[2]));

/**
 * Return `count-weight` when a row counts items but the available price is
 * measured by weight, and null when the existing scaling rule is usable.
 *
 * This is deliberately a guard, not a conversion table. A thigh, fillet or
 * bare recipe count has no honest gram value unless the product data supplies
 * one. Explicit purchase units such as tins and bags remain valid, as do
 * listings that declare their item count and loose produce marked `each`.
 */
export const priceScalingIssue = (qty, listing = {}, itemName = '', typical = typicalPriceFor(itemName)) => {
  const match = String(qty || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match || !(Number(match[1].replace(',', '.')) > 0)) return null;
  const unit = match[2].trim().toLowerCase();
  if (packageUnitMismatch(qty, listing, itemName, typical)) return 'unit-mismatch';
  if (isMeasureQuantity(qty) && !measureQuantity(qty)) return 'unit-mismatch';
  if (isKnownMeasureUnit(unit) || !COUNT_WORDS.test(unit) || typical?.each) return null;

  const holds = listingContents(listing.packSize, listing.name);
  if (holds.count) return null;
  const typicalPack = String(typical?.pack || '');
  const typicalMeasure = measureAmount(typicalPack);
  const typicalAmount = typicalMeasure?.amount;
  const listingText = `${listing.packSize || ''} ${listing.name || ''}`;
  const listingMeasure = hasMeasureLabel(listingText);
  const weighed = listing.weighed === true
    || (listing.weighed !== false && Boolean(holds.grams || typicalAmount));
  if (!weighed || PURCHASE_UNITS.test(unit)) return null;
  // Only the catalogue's explicit container can supply the pack reading.
  // Generic listing words such as "pack" or "tray" do not say how many items
  // are inside, and a different weighed listing cannot borrow the typical pack.
  const unparsedWeight = listing.weighed === true && !holds.grams;
  const sameTypicalPack = !unparsedWeight && (listingMeasure
    ? Boolean(holds.grams && typicalAmount && holds.dim === typicalMeasure?.dim && holds.grams === typicalAmount)
    : !holds.grams);
  if (!unit && sameTypicalPack && CONTAINER_WORD.test(typicalPack)) return null;
  return 'count-weight';
};

/**
 * Scale a counted receipt line when its unit and the row's unit agree.
 * `receiptPrices` has already divided the line total by the receipt count,
 * so four fillets need four times the one-fillet price, not four packs.
 */
export const countedReceiptScale = (qty, paid, itemName = '') => {
  const paidUnit = singularUnit(String(paid?.countUnit || '').toLowerCase());
  if (!paidUnit) return null;
  const text = String(qty || '').trim();
  if (!text) return 1;
  const match = text.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match || !(Number(match[1].replace(',', '.')) > 0)) return null;
  const unit = match[2].trim().toLowerCase();
  if (isKnownMeasureUnit(unit)) return null;
  const needUnit = singularUnit(unit);
  const itemWords = String(itemName || '').toLowerCase().split(/[^a-z]+/).filter(Boolean).map(singularUnit);
  const compatible = !needUnit || needUnit === paidUnit || itemWords.includes(needUnit);
  return compatible ? Math.max(1, Math.ceil(Number(match[1].replace(',', '.')))) : null;
};

export const PRICE_SCALING_MESSAGE = 'The available price is for a weight, but this row counts items. Add a weight or type a price.';
export const UNIT_SCALING_MESSAGE = 'The available price and this row use different quantity units. Add a compatible quantity or type a price.';
