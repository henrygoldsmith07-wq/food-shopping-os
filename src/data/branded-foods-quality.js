/**
 * Well-known brands that earlier waves never reached.
 *
 * Same rules as every branded wave: typical published UK label values per
 * 100 g or 100 ml, salt as the label prints it, carbohydrate excluding fibre.
 * The pack in the hand is the authority — manufacturers reformulate.
 */

import { brandedRow } from './food-row.js';

const ROWS = [
  // Breakfast cereal — the big four that were missing.
  [['special-k-original', 'Kellogg’s Special K', '🥣', [379, 14.5, 71, 1.3, 3, 7, 0.3, 0.42], 30, ['breakfast', 'cereal', 'high-protein']], 'Kellogg’s'],
  [['shreddies-original', 'Nestlé Shreddies', '🥣', [365, 11.5, 69, 2, 8, 9, 0.4, 0.35], 40, ['breakfast', 'cereal', 'high-fibre']], 'Nestlé'],
  [['coco-pops', 'Kellogg’s Coco Pops', '🥣', [387, 6, 84, 1.5, 1, 35, 0.5, 0.47], 30, ['breakfast', 'cereal']], 'Kellogg’s'],
  [['rice-krispies', 'Kellogg’s Rice Krispies', '🥣', [383, 7.5, 86, 1, 1, 3, 0.2, 0.65], 30, ['breakfast', 'cereal']], 'Kellogg’s'],
  [['cheerios-original', 'Nestlé Cheerios', '🥣', [378, 9, 71, 4, 7, 21, 0.7, 0.5], 30, ['breakfast', 'cereal', 'high-fibre']], 'Nestlé'],
  [['shredded-wheat-original', 'Nestlé Shredded Wheat', '🥣', [368, 10.5, 68, 2, 11, 2.6, 0.4, 0.01], 45, ['breakfast', 'cereal', 'high-fibre']], 'Nestlé'],
  [['scotts-porage-oats', 'Scott’s Porage Oats', '🥣', [368, 11, 60, 8, 9, 1, 1.5, 0], 40, ['breakfast', 'porridge', 'high-fibre']], 'Scott’s'],
  [['dorset-cereals-muesli', 'Dorset Cereals Simply Delicious Muesli', '🥣', [351, 9.6, 57, 8.7, 7, 17, 1.6, 0.05], 50, ['breakfast', 'cereal', 'high-fibre']], 'Dorset Cereals'],

  // Chocolate and sweets.
  [['twix-original', 'Mars Twix', '🍫', [494, 4.9, 64, 23.5, 2, 50, 14, 0.55], 50, ['snack', 'treat', 'chocolate']], 'Mars'],
  [['mms-choco', 'M&M’s Choco', '🍫', [478, 4.3, 67, 21, 2, 60, 12, 0.5], 42, ['snack', 'treat', 'chocolate']], 'Mars'],
  [['ferrero-rocher', 'Ferrero Rocher', '🍫', [596, 8.3, 47, 42.6, 3.4, 40, 15, 0.18], 37.5, ['snack', 'treat', 'chocolate']], 'Ferrero'],
  [['lindor-milk', 'Lindt Lindor Milk Chocolate', '🍫', [570, 6, 50, 40, 2, 47, 28, 0.25], 25, ['snack', 'treat', 'chocolate']], 'Lindt'],
  [['haagen-dazs-vanilla', 'Häagen-Dazs Vanilla Ice Cream', '🍨', [244, 3.5, 22, 16, 0, 21, 9.2, 0.13], 100, ['dessert', 'frozen', 'dairy'], null, 'ml'], 'Häagen-Dazs'],
  [['little-moons-choc', 'Little Moons Choc Mochi', '🍡', [270, 3, 44, 9, 1, 24, 4, 0.2], 96, ['dessert', 'frozen']], 'Little Moons'],

  // Crackers, bread and savoury baking.
  [['ryvita-dark-rye', 'Ryvita Dark Rye Crispbread', '🍞', [340, 10, 61, 2.1, 14, 4, 0.4, 1.1], 27, ['snack', 'high-fibre']], 'Ryvita'],
  [['nairns-oatcakes', 'Nairn’s Rough Oatcakes', '🍪', [425, 8.6, 58, 16, 8, 1.1, 2.6, 0.72], 34, ['snack', 'high-fibre']], 'Nairn’s'],
  [['new-york-bakery-bagels', 'New York Bakery Co Plain Bagels', '🥯', [262, 9.5, 50, 1.5, 2.6, 5.1, 0.3, 0.9], 95, ['bread', 'breakfast']], 'New York Bakery Co'],

  // Cheese and dairy.
  [['dairylea-spread', 'Dairylea Spreadable Cheese', '🧀', [299, 12, 4, 26, 0, 4, 16, 1.4], 30, ['dairy', 'cheese']], 'Dairylea'],
  [['boursin-garlic-herbs', 'Boursin Garlic & Herbs', '🧀', [410, 7.6, 3, 41, 0, 3, 29, 1.5], 30, ['dairy', 'cheese']], 'Boursin'],
  [['onken-natural-yogurt', 'Onken Natural Set Yogurt', '🥣', [84, 5.5, 6.9, 3.9, 0, 6.9, 2.5, 0.15], 150, ['dairy', 'yogurt']], 'Onken'],

  // Store cupboard.
  [['bisto-gravy-granules', 'Bisto Original Gravy Granules', '🍲', [372, 5, 59, 10, 1, 8, 4.4, 18.5], 20, ['store-cupboard', 'sauce']], 'Bisto'],
  [['hartleys-strawberry-jam', 'Hartley’s Seedless Strawberry Jam', '🍓', [269, 0.4, 66, 0, 1, 66, 0, 0.03], 15, ['spread', 'store-cupboard']], 'Hartley’s'],
  [['skippy-peanut-butter', 'Skippy Smooth Peanut Butter', '🥜', [613, 24, 21, 51, 5.6, 9.4, 10.5, 1.06], 32, ['spread', 'store-cupboard', 'high-protein']], 'Skippy'],

  // Drinks.
  [['san-pellegrino-sparkling', 'San Pellegrino Sparkling Water', '💧', [0, 0, 0, 0, 0, 0, 0, 0], 750, ['drink'], null, 'ml'], 'San Pellegrino'],
  [['evian-still', 'Evian Natural Mineral Water', '💧', [0, 0, 0, 0, 0, 0, 0, 0], 500, ['drink'], null, 'ml'], 'Evian'],
  [['vimto-sparkling', 'Vimto Sparkling', '🥤', [19, 0, 4.5, 0, 0, 4.5, 0, 0.02], 330, ['drink'], null, 'ml'], 'Vimto'],
  [['costa-cappuccino', 'Costa Cappuccino (Semi-Skimmed)', '☕', [54, 4.4, 6.4, 0.4, 0, 6.4, 0.24, 0.16], 340, ['drink', 'coffee'], null, 'ml'], 'Costa'],

  // Beer and cider — alcohol declared in grams per 100 ml.
  [['guinness-draught', 'Guinness Draught', '🍺', [30, 0.3, 2.3, 0, 0, 0, 0, 0.01, 3.3], 440, ['drink', 'alcohol'], null, 'ml'], 'Guinness'],
  [['peroni-nastro', 'Peroni Nastro Azzurro', '🍺', [37, 0.3, 2.6, 0, 0, 0, 0, 0.01, 4], 330, ['drink', 'alcohol'], null, 'ml'], 'Peroni'],
  [['heineken-lager', 'Heineken Lager', '🍺', [37, 0.5, 2.4, 0, 0, 0, 0, 0.01, 3.9], 330, ['drink', 'alcohol'], null, 'ml'], 'Heineken'],
  [['strongbow-original', 'Strongbow Original Cider', '🍺', [43, 0, 2.9, 0, 0, 2, 0, 0.01, 3.55], 440, ['drink', 'alcohol'], null, 'ml'], 'Strongbow'],
  [['thatchers-gold', 'Thatchers Gold Cider', '🍺', [47, 0, 4.4, 0, 0, 3.5, 0, 0.01, 3.55], 500, ['drink', 'alcohol'], null, 'ml'], 'Thatchers'],
];

export const BRANDED_FOODS_QUALITY = ROWS.map(([row, brand]) => brandedRow(row, brand));
