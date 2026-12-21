/**
 * One way to read a quantity, for the whole app.
 *
 * A pantry row says "2 tins". A recipe says "400 g". A receipt says "1 x 400G".
 * A shopping row says "1/2 pack". Until these are the same kind of thing, the
 * app cannot answer the only question the week actually asks: *do I have
 * enough?* This module is the single place that turns text into a number with
 * a dimension attached, and it is deliberately strict about three things:
 *
 *  1. Mass and volume are different dimensions and never silently mix. 100 g of
 *     yogurt is not 100 ml of yogurt. Crossing them needs `convert`, an
 *     explicit density, and the result is always marked approximate.
 *  2. A package size is only exact when we know that package for that
 *     ingredient. "1 tin" of chopped tomatoes is 400 g; "1 jar" of something we
 *     have no entry for is a guess, and says so.
 *  3. Text it cannot read returns null. "To serve" is not a quantity, and an
 *     invented number is worse than an admitted gap.
 *
 * Confidence is part of the parse, not a label bolted on afterwards:
 *   exact       — a stated measurement, or a package size we are sure of
 *   approximate — hedged ("about 400 g"), a range, a generic package size, or
 *                 a density conversion
 *   unknown     — reserved for callers describing a row with no quantity at all
 */

import { packageSize } from '../data/package-sizes.js';

export const DIMENSIONS = ['mass', 'volume', 'count'];

/* ---------- Unit tables ---------- */

/** Grams per unit. UK retail conventions. */
const MASS_UNITS = {
  g: 1, gram: 1, grams: 1, gramme: 1, grammes: 1, gr: 1,
  kg: 1000, kilo: 1000, kilos: 1000, kilogram: 1000, kilograms: 1000,
  oz: 28.349523125, ounce: 28.349523125, ounces: 28.349523125,
  lb: 453.59237, lbs: 453.59237, pound: 453.59237, pounds: 453.59237,
};

/**
 * Millilitres per unit. A UK tablespoon is 15 ml and a teaspoon 5 ml. `cup` is
 * the 240 ml measure used by the recipe sites people import from — it is a
 * genuine ambiguity (US 236.6, metric 250), so anything measured in cups is
 * marked approximate rather than pretending to a precision it hasn't got.
 */
const VOLUME_UNITS = {
  ml: 1, millilitre: 1, millilitres: 1, milliliter: 1, milliliters: 1, cc: 1,
  l: 1000, litre: 1000, litres: 1000, liter: 1000, liters: 1000,
  tsp: 5, teaspoon: 5, teaspoons: 5,
  dsp: 10, dessertspoon: 10, dessertspoons: 10,
  tbsp: 15, tablespoon: 15, tablespoons: 15, tbs: 15,
  cup: 240, cups: 240,
  floz: 28.4130625,
  pint: 568.26125, pints: 568.26125,
};

/** Shared measure vocabulary for guards, including approximate recipe measures. */
export const isMeasureUnit = (unit) => {
  const value = String(unit || '').toLowerCase();
  return Boolean(MASS_UNITS[value] || VOLUME_UNITS[value] || value === 'cl' || value === 'pt');
};

/** Units whose reading is inherently vague — parsed, but never precise. */
const VAGUE_UNITS = new Set([
  'pinch', 'pinches', 'dash', 'dashes', 'splash', 'splashes', 'handful',
  'handfuls', 'knob', 'knobs', 'drizzle', 'glug', 'sprinkle',
]);

/** Things you count. Anything here can also carry a package size. */
const COUNT_UNITS = new Set([
  'tin', 'can', 'pack', 'packet', 'bag', 'box', 'bottle', 'jar', 'carton',
  'loaf', 'piece', 'egg', 'unit', 'portion', 'serving', 'bunch', 'head', 'bar',
  'tub', 'tray', 'roll', 'slice', 'nest', 'scoop', 'clove', 'thumb', 'square',
  'stick', 'bulb', 'sprig', 'fillet', 'breast', 'thigh', 'punnet', 'sachet',
  'pouch', 'block', 'ball', 'wrap', 'tortilla', 'rasher', 'link', 'cube',
  'pot', 'tube', 'dozen', 'lemon', 'lime', 'onion', 'apple', 'banana', 'pepper',
  'potato', 'tomato', 'carrot', 'courgette', 'aubergine', 'avocado', 'mushroom',
  ...VAGUE_UNITS,
]);

/** Irregular plurals; the rest fall back to stripping a trailing "s"/"es". */
const IRREGULAR_SINGULAR = {
  loaves: 'loaf', leaves: 'leaf', potatoes: 'potato', tomatoes: 'tomato',
  boxes: 'box', bunches: 'bunch', dashes: 'dash', splashes: 'splash',
  pinches: 'pinch', sandwiches: 'sandwich', halves: 'half', knives: 'knife',
};

/** The other way: a singular count noun to the plural a person writes. */
const IRREGULAR_PLURAL = Object.fromEntries(
  Object.entries(IRREGULAR_SINGULAR).map(([plural, singular]) => [singular, plural]),
);

/**
 * "bunch" → "bunches", "loaf" → "loaves", "tin" → "tins". Used when a
 * quantity is written back as text, so a merged pantry row reads "2 bunches"
 * rather than "2 bunchs". `singularUnit` reads every form this returns.
 */
export const pluralUnit = (unit) => {
  const u = String(unit || '');
  if (!u) return '';
  const lower = u.toLowerCase();
  if (IRREGULAR_PLURAL[lower]) return IRREGULAR_PLURAL[lower];
  if (IRREGULAR_SINGULAR[lower]) return u; // already plural
  if (lower.endsWith('s')) return u; // "glass"-like or already plural: leave it
  if (/(ch|sh|x|z)$/.test(lower)) return `${u}es`;
  if (/[^aeiou]y$/.test(lower)) return `${u.slice(0, -1)}ies`;
  return `${u}s`;
};

export const singularUnit = (unit) => {
  const u = String(unit || '').toLowerCase();
  if (!u) return '';
  if (IRREGULAR_SINGULAR[u]) return IRREGULAR_SINGULAR[u];
  if (MASS_UNITS[u] || VOLUME_UNITS[u]) return u;
  if (u.endsWith('ies') && u.length > 4) return `${u.slice(0, -3)}y`;
  if (u.endsWith('es') && COUNT_UNITS.has(u.slice(0, -2))) return u.slice(0, -2);
  if (u.endsWith('s') && !u.endsWith('ss') && u.length > 2) return u.slice(0, -1);
  return u;
};

/**
 * Grams per millilitre, for the few staples where a recipe measures by spoon
 * and the packet measures by weight. Everyday cooking figures, only ever used
 * through `convert`, and always downgraded to approximate.
 */
export const DENSITIES = {
  water: 1, 'semi-skimmed milk': 1.03, 'greek yogurt': 1.03, 'coconut milk': 0.98,
  'olive oil': 0.91, 'vegetable oil': 0.92, 'rapeseed oil': 0.92, 'sesame oil': 0.92,
  honey: 1.42, 'maple syrup': 1.32, 'soy sauce': 1.15, passata: 1.05,
  'tomato puree': 1.1, 'peanut butter': 1.08, tahini: 1.05, flour: 0.53,
  sugar: 0.85, salt: 1.2, rice: 0.85, oats: 0.41, butter: 0.91,
  // Common shop names for the staples above. Approximate cup-weight figures
  // (King Arthur ingredient weight chart, USDA FoodData Central household
  // measures); a packet-vs-spoon bridge, never a nutrition figure.
  'plain flour': 0.53, 'self-raising flour': 0.53, 'wholemeal flour': 0.51, 'bread flour': 0.54,
  'caster sugar': 0.85, 'granulated sugar': 0.85, 'brown sugar': 0.93, 'icing sugar': 0.5,
  'basmati rice': 0.85, 'long grain rice': 0.85, 'cocoa powder': 0.42, 'rolled oats': 0.41,
  'porridge oats': 0.41, 'double cream': 1.0, 'whole milk': 1.03, 'skimmed milk': 1.03,
  'sea salt': 1.2, 'table salt': 1.2,
  // Grated/shredded cheese by the cup (USDA FoodData Central: cheddar 113 g,
  // mozzarella 112 g, parmesan 100 g per US cup). Approximate; lets "1 cup grated"
  // fold into a "200 g" block instead of listing two rows.
  cheddar: 0.48, mozzarella: 0.47, parmesan: 0.42,
  // More cupboard staples a recipe spoons or cups but a packet weighs (King
  // Arthur weight chart; USDA household measures, per US cup or tbsp).
  cornflour: 0.54, 'baking powder': 0.93, 'ground almonds': 0.41,
  'desiccated coconut': 0.36, couscous: 0.73, 'red lentils': 0.81, polenta: 0.68,
  mayonnaise: 0.93, 'sour cream': 0.97, 'cream cheese': 0.98, 'golden syrup': 1.4,
  ketchup: 1.02, 'white wine vinegar': 1.01,
};

/* ---------- Text normalisation ---------- */

export const UNICODE_FRACTIONS = {
  '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅕': 0.2, '⅖': 0.4,
  '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6, '⅛': 0.125, '⅜': 0.375,
  '⅝': 0.625, '⅞': 0.875,
};

/** Words that admit the number is not measured. Stripped, but remembered. */
const HEDGES = /\b(?:about|approx|approximately|roughly|around|circa|some|a\s+few|generous|heaped|heaping|scant|rounded|large|medium|small|big|good)\b/g;

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};

const normalise = (value) => {
  let text = String(value ?? '').toLowerCase().trim();
  if (!text) return '';
  text = text
    .replace(/[×✕✖]/g, 'x')
    .replace(/[–—]/g, '-')
    .replace(/~/g, ' about ')
    .replace(/\bfl\.?\s*oz\b/g, 'floz')
    .replace(/\bfluid\s+ounces?\b/g, 'floz')
    .replace(/(\d),(\d{3})\b/g, '$1$2') // 1,000 g
    .replace(/(\d),(\d)/g, '$1.$2') // European decimal comma
    .replace(/\bhalf\s+(?:a|an)\s+/g, '0.5 ')
    .replace(/^half\s+/, '0.5 ')
    // "two onions" / "one onion": a leading number word, but not "one 400g tin" (already read as one tin).
    .replace(/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?=[a-z])/, (_, w) => `${NUMBER_WORDS[w]} `)
    .replace(/\bquarter\s+(?:of\s+)?(?:a|an)\s+/g, '0.25 ')
    .replace(/^(?:a\s+)?couple\s+of\s+/, '2 ');
  // Unicode fractions → decimals, keeping "1½" and "1 ½" both meaning 1.5.
  for (const [glyph, value_] of Object.entries(UNICODE_FRACTIONS)) {
    text = text.replace(new RegExp(`(\\d)\\s*${glyph}`, 'g'), (_, whole) => `${Number(whole) + value_}`);
    text = text.replace(new RegExp(glyph, 'g'), `${value_}`);
  }
  // ASCII fractions: "1 1/2" → 1.5, "1/2" → 0.5.
  text = text
    .replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, (_, w, n, d) => `${Number(w) + Number(n) / Number(d)}`)
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_, n, d) => `${Number(n) / Number(d)}`);
  return text.replace(/\s+/g, ' ').trim();
};

const NUM = '\\d+(?:\\.\\d+)?';

const unitDim = (unit) => {
  if (MASS_UNITS[unit]) return 'mass';
  if (VOLUME_UNITS[unit]) return 'volume';
  return null;
};

const toBase = (amount, unit) => {
  if (MASS_UNITS[unit]) return { amount: amount * MASS_UNITS[unit], dim: 'mass' };
  if (VOLUME_UNITS[unit]) return { amount: amount * VOLUME_UNITS[unit], dim: 'volume' };
  return null;
};

export const round2 = (n) => Math.round(n * 100) / 100;

const measurement = (amount, unit, extra = {}) => {
  const base = toBase(amount, unit);
  if (!base) return null;
  return {
    amount: round2(base.amount),
    dim: base.dim,
    unit: base.dim === 'mass' ? 'g' : 'ml',
    confidence: 'exact',
    ...extra,
  };
};

/* ---------- The parser ---------- */

/**
 * Read a quantity string.
 *
 * Returns null when the text holds no quantity ("to serve", "a splash of
 * whatever you like"), and otherwise:
 *   { amount, dim, unit, confidence, raw, ...detail }
 * where `amount` is grams for mass, millilitres for volume, and a plain count
 * for 'count'. `unit` is 'g' | 'ml' | the singular count noun.
 *
 * `ingredient` should be a canonical name — it unlocks the package sizes we are
 * confident about, so "1 tin" of coconut milk reads as 400 ml rather than a
 * generic 400 g.
 */
export const parseQuantity = (value, { ingredient = '' } = {}) => {
  const raw = String(value ?? '').trim();
  // "-2 g" is not two grams: a negative amount is unreadable, never silently positive.
  if (/^[-−–]\s*\d/.test(raw)) return null;
  // "1e3 g" is not three grams: scientific notation is unreadable here.
  if (/^\d+(?:[.,]\d+)?e[-+]?\d/i.test(raw)) return null;
  let text = normalise(raw);
  if (!text) return null;

  let hedged = false;
  const dehedged = text.replace(HEDGES, ' ').replace(/\s+/g, ' ').trim();
  if (dehedged !== text) {
    hedged = true;
    text = dehedged;
  }
  if (!text) return null;
  // "a pinch", "an onion" — an article is a count of one, not a vagueness.
  text = text.replace(/^an?\s+/, '1 ');
  // "1, juiced" / "2, finely chopped": a bare count with a prep note is still
  // a count of the thing itself. (A comma between digits is a thousands
  // separator, handled by normalise, so it never reaches here.)
  text = text.replace(/^(\d+(?:\.\d+)?)\s*,\s*[a-z][a-z\s-]*$/, '$1');
  // "2 whole" is how a merged list labels a bare count next to a weight; it
  // must read back as the same plain count so "2 + 1 whole" adds to 3.
  text = text.replace(/^(\d+(?:\.\d+)?)\s+(?:whole|wholes)$/, '$1');

  // A range — "2-3 tbsp", "2 to 3 tbsp". We plan against the top of the range
  // so a shopping list never sends you home short, and record both ends.
  let range = null;
  const ranged = text.match(new RegExp(`^(${NUM})\\s*(?:-|to)\\s*(${NUM})\\s*(.*)$`));
  if (ranged) {
    const min = Number(ranged[1]);
    const max = Number(ranged[2]);
    if (max > min) {
      range = { min, max };
      text = `${max}${ranged[3] ? ` ${ranged[3]}` : ''}`.trim();
    }
  }

  const finish = (parsed) => {
    if (!parsed) return null;
    const approximate = hedged || Boolean(range) || parsed.confidence === 'approximate';
    return {
      ...parsed,
      raw,
      ...(range ? { range } : {}),
      ...(hedged ? { hedged: true } : {}),
      confidence: approximate ? 'approximate' : 'exact',
    };
  };

  const unitAlt = [...Object.keys(MASS_UNITS), ...Object.keys(VOLUME_UNITS)]
    .sort((a, b) => b.length - a.length).join('|');

  // "3 x 200 g" / "3 x 200g tins" — a multipack states its own size.
  const pack = text.match(new RegExp(`^(${NUM})\\s*x\\s*(${NUM})\\s*(${unitAlt})\\b`));
  if (pack) {
    const count = Number(pack[1]);
    const size = Number(pack[2]);
    const parsed = measurement(count * size, pack[3], {
      pack: { count, size, unit: pack[3] },
    });
    if (parsed) return finish(parsed);
  }

  // "400 g x 2" — the same multipack written size-first; the count must not be dropped.
  const packAfter = text.match(new RegExp(`^(${NUM})\\s*(${unitAlt})\\s*x\\s*(${NUM})(?:\\s+[a-z]+)?$`));
  if (packAfter) {
    const size = Number(packAfter[1]);
    const count = Number(packAfter[3]);
    const parsed = measurement(count * size, packAfter[2], {
      pack: { count, size, unit: packAfter[2] },
    });
    if (parsed) return finish(parsed);
  }

  // "2 x tins" — a multipack without a stated size falls back to the package table.
  const packCount = text.match(new RegExp(`^(${NUM})\\s*x\\s*([a-z]+)$`));
  if (packCount) {
    const parsed = fromCount(Number(packCount[1]), packCount[2], ingredient);
    if (parsed) return finish(parsed);
  }

  // "1 tin (400 g)" / "400 g tin" / "1 pack 250g" — an explicit size wins over
  // any table, because the packet in your hand beats our average.
  const stated = text.match(new RegExp(`(${NUM})\\s*(${unitAlt})\\b`));
  const countWord = text.match(new RegExp(`(?:^|[^a-z])(${NUM})\\s*([a-z]+)`));
  if (stated) {
    const size = Number(stated[1]);
    const unit = stated[2];
    // Leading count with a bracketed or trailing size: "2 tins (400g)".
    const leading = text.match(new RegExp(`^(${NUM})\\s*([a-z]+)\\b`));
    const leadingUnit = leading ? singularUnit(leading[2]) : '';
    if (leading && leadingUnit && COUNT_UNITS.has(leadingUnit) && !unitDim(leading[2])) {
      const parsed = measurement(Number(leading[1]) * size, unit, {
        count: { amount: Number(leading[1]), unit: leadingUnit, size, sizeUnit: unit },
      });
      if (parsed) return finish(parsed);
    }
    // Compound metric: "1 kg 500 g".
    const compound = text.match(new RegExp(`^(${NUM})\\s*(${unitAlt})\\s+(${NUM})\\s*(${unitAlt})\\b`));
    if (compound) {
      const first = toBase(Number(compound[1]), compound[2]);
      const second = toBase(Number(compound[3]), compound[4]);
      if (first && second && first.dim === second.dim) {
        return finish({
          amount: round2(first.amount + second.amount),
          dim: first.dim,
          unit: first.dim === 'mass' ? 'g' : 'ml',
          confidence: 'exact',
        });
      }
    }
    const parsed = measurement(size, unit, {
      // Cups and spoons are real measures, but not precise ones.
      ...(unit === 'cup' || unit === 'cups' ? { confidence: 'approximate' } : {}),
    });
    if (parsed) return finish(parsed);
  }

  // "2 tins", "4 eggs", "1 clove", "0.5 pack"
  if (countWord) {
    const parsed = fromCount(Number(countWord[1]), countWord[2], ingredient);
    if (parsed) return finish(parsed);
  }

  // "a pinch" / "a handful" — countable words with no number in front.
  const bareUnit = text.match(/^([a-z]+)$/);
  if (bareUnit) {
    const unit = singularUnit(bareUnit[1]);
    if (COUNT_UNITS.has(unit)) {
      return finish({
        amount: 1,
        dim: 'count',
        unit,
        confidence: VAGUE_UNITS.has(unit) ? 'approximate' : 'exact',
        ...(VAGUE_UNITS.has(unit) ? { vague: true } : {}),
      });
    }
    return null;
  }

  // A bare number is a count of the thing itself: "2" carrots.
  const bare = text.match(new RegExp(`^(${NUM})$`));
  if (bare) {
    return finish({ amount: Number(bare[1]), dim: 'count', unit: 'unit', confidence: 'exact' });
  }

  return null;
};

/** A count of packages, normalised to mass/volume when we know the package. */
function fromCount(amount, rawUnit, ingredient) {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = singularUnit(rawUnit);
  if (!COUNT_UNITS.has(unit)) return null;
  if (unit === 'dozen') {
    return { amount: amount * 12, dim: 'count', unit: 'unit', confidence: 'exact' };
  }
  const size = packageSize(unit, ingredient);
  if (size) {
    // A size we know for this ingredient is a fact, and so is a package that is
    // standardised across the shelf. A generic average is not.
    const confidence = size.source === 'ingredient' || size.standard ? 'exact' : 'approximate';
    const dim = size.dim;
    const baseUnit = dim === 'count' ? 'unit' : (dim === 'mass' ? 'g' : 'ml');
    return {
      amount: round2(amount * size.amount),
      dim,
      unit: baseUnit,
      confidence,
      count: { amount, unit, size: size.amount, sizeUnit: baseUnit, source: size.source },
    };
  }
  return {
    amount,
    dim: 'count',
    unit,
    confidence: VAGUE_UNITS.has(unit) ? 'approximate' : 'exact',
    ...(VAGUE_UNITS.has(unit) ? { vague: true } : {}),
  };
}
