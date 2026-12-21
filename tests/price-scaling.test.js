import { describe, expect, it } from 'vitest';
import { createExampleWeekState } from '../src/data/exampleWeek.js';
import { estimateBasket, listTotals, receiptPrices, rowEstimate } from '../src/lib/basket-estimate.js';
import { shoppingNameKey } from '../src/lib/shopping-names.js';
import { priceScalingIssue } from '../src/lib/price-scaling.js';
import { listingContents } from '../src/data/typical-prices.js';

const now = Date.parse('2026-12-18T12:00:00Z');

describe('unit-safe row price estimates', () => {
  it('does not turn a recipe count into six weighed receipt packs', () => {
    const demo = createExampleWeekState('2026-12-18');
    const chicken = demo.shoppingList.find((item) => item.name === 'Chicken thighs');
    const evidence = { receipts: receiptPrices(demo.shops), now };
    const estimate = rowEstimate(chicken, evidence);

    expect(chicken.qty).toBe('8');
    expect(estimate).toMatchObject({
      price: null,
      source: 'unpriced',
      reason: 'count-weight',
      sources: ['receipt', 'typical'],
    });
    expect(estimate.detail).toMatch(/Add a weight or type a price/);
    expect(estimate.price).not.toBe(27);
    expect(estimateBasket([chicken], evidence)).toMatchObject({
      estimated: 0,
      total: 0,
      estimatedCount: 0,
      unknownCount: 1,
    });
    expect(listTotals([chicken], evidence)).toMatchObject({ total: 0, unpriced: 1, left: 1 });
  });

  it('keeps compatible weight scaling and counted-pack pricing', () => {
    const demo = createExampleWeekState('2026-12-18');
    const receipts = receiptPrices(demo.shops);
    expect(rowEstimate({ name: 'Chicken thighs', qty: '600 g' }, { receipts, now })).toMatchObject({ price: 4.5, source: 'receipt' });
    expect(rowEstimate({ name: 'Chicken thighs', qty: '1 kg' }, { receipts, now })).toMatchObject({ price: 7.5, source: 'receipt' });

    const beans = [{ store: 'Aldi', date: '2026-12-13', items: [{ name: 'Baked beans', price: 0.9, qty: '2' }] }];
    expect(rowEstimate({ name: 'Baked beans', qty: '2 tins' }, { receipts: receiptPrices(beans), now })).toMatchObject({ price: 0.9, source: 'receipt' });
  });

  it('uses a later source when it declares a compatible item count', () => {
    const demo = createExampleWeekState('2026-12-18');
    const key = shoppingNameKey('Chicken thighs');
    const evidence = {
      receipts: receiptPrices(demo.shops),
      live: { [key]: { best: { price: 6.8, name: 'Test Chicken thighs 8 pack', packSize: '8 pack', retailer: 'Test shop' } } },
      now,
    };
    expect(rowEstimate({ name: 'Chicken thighs', qty: '8' }, evidence)).toMatchObject({ price: 6.8, source: 'live' });
  });

  it('lets the shopper replace an incompatible estimate with their own price', () => {
    const demo = createExampleWeekState('2026-12-18');
    const chicken = demo.shoppingList.find((item) => item.name === 'Chicken thighs');
    expect(rowEstimate({ ...chicken, price: 9.5 }, { receipts: receiptPrices(demo.shops), now })).toMatchObject({ price: 9.5, source: 'yours' });
  });

  it('divides counted receipt lines with units before scaling the row', () => {
    const shops = [{ store: 'Demo Grocer', date: '2026-12-16', items: [{ name: 'Salmon fillet', price: 5.4, qty: '2 fillets' }] }];
    const receipts = receiptPrices(shops);
    const key = shoppingNameKey('Salmon fillet');
    expect(receipts[key]).toMatchObject({ price: 2.7, count: 2, countUnit: 'fillets' });
    expect(rowEstimate({ name: 'Salmon fillets', qty: '4' }, { receipts, now })).toMatchObject({ price: 10.8, source: 'receipt' });
  });

  it('rejects a bare count against a weighed pack even when its name says pack', () => {
    const key = shoppingNameKey('Chicken thighs');
    const evidence = {
      live: { [key]: { best: { price: 6.8, name: 'Chicken thighs 1 kg pack', packSize: '1 kg', retailer: 'Test shop' } } },
      now,
    };
    const estimate = rowEstimate({ name: 'Chicken thighs', qty: '8' }, evidence);
    expect(estimate).toMatchObject({ price: null, source: 'unpriced', reason: 'count-weight' });
    expect(estimate.price).not.toBe(40.8);
  });

  it('does not use a counted receipt as a weight conversion', () => {
    const shops = [{ store: 'Aldi', date: '2026-12-18', items: [{ name: 'Baked beans', price: 0.9, qty: '2 tins' }] }];
    const estimate = rowEstimate({ name: 'Baked beans', qty: '800 g' }, { receipts: receiptPrices(shops), now });
    expect(estimate.source).not.toBe('receipt');
    expect(estimate.price).not.toBe(0.45);
  });

  it('keeps the unrounded receipt basis until the row total is rounded', () => {
    const shops = [{ store: 'Aldi', date: '2026-12-18', items: [{ name: 'Salmon fillet', price: 1, qty: '3 fillets' }] }];
    const receipts = receiptPrices(shops);
    expect(rowEstimate({ name: 'Salmon fillets', qty: '3 fillets' }, { receipts, now })).toMatchObject({ price: 1, source: 'receipt' });
  });

  it('fails closed when a listing weight uses an unparsed unit', () => {
    const key = shoppingNameKey('Baked beans');
    const listing = { price: 6.8, name: 'Baked beans 1 lb tray', packSize: '1 lb', weighed: true };
    expect(priceScalingIssue('8', listing, 'Baked beans')).toBe('count-weight');
    const estimate = rowEstimate({ name: 'Baked beans', qty: '8' }, { live: { [key]: { best: listing } }, now });
    expect(estimate.source).not.toBe('live');
    expect(estimate.price).not.toBe(40.8);
  });

  it('rejects legacy counted receipts for long-form and imperial measures', () => {
    const shops = [{ store: 'Aldi', date: '2026-12-18', items: [{ name: 'Baked beans', price: 0.9, qty: '2' }] }];
    const receipts = receiptPrices(shops);
    for (const qty of ['800 grams', '2 lb', '2 litres']) {
      expect(rowEstimate({ name: 'Baked beans', qty }, { receipts, now }).source).not.toBe('receipt');
    }
    expect(rowEstimate({ name: 'Baked beans', qty: '2 tins' }, { receipts, now })).toMatchObject({ price: 0.9, source: 'receipt' });
  });

  it('distinguishes a row package count from the items inside a listing', () => {
    const key = shoppingNameKey('Chicken thighs');
    const live = { [key]: { best: { price: 6.8, name: 'Chicken thighs 8 pack', packSize: '8 pack' } } };
    expect(rowEstimate({ name: 'Chicken thighs', qty: '2 packs' }, { live, now })).toMatchObject({ price: 13.6, source: 'live' });
    expect(rowEstimate({ name: 'Chicken thighs', qty: '8' }, { live, now })).toMatchObject({ price: 6.8, source: 'live' });
  });

  it('scales imperial and long-form measures instead of charging one pack', () => {
    const cases = [
      ['Baked beans', '2 lb', 'Baked beans 1 lb', '1 lb', 6.8, 13.6],
      ['Baked beans', '2 kilograms', 'Baked beans 1 kg', '1 kg', 2, 4],
      ['Milk', '500 millilitres', 'Milk 250 ml', '250 ml', 1, 2],
    ];
    for (const [name, qty, listingName, packSize, price, expected] of cases) {
      const key = shoppingNameKey(name);
      const live = { [key]: { best: { price, name: listingName, packSize, weighed: true } } };
      expect(rowEstimate({ name, qty }, { live, now })).toMatchObject({ price: expected, source: 'live' });
    }
  });

  it('does not cross mass and volume when no typical fallback exists', () => {
    const key = shoppingNameKey('zzz widget');
    const live = { [key]: { best: { price: 1, name: 'zzz widget 500 g', packSize: '500 g', weighed: true } } };
    expect(rowEstimate({ name: 'zzz widget', qty: '500 ml' }, { live, now })).toMatchObject({ price: null, source: 'unpriced' });
  });

  it('honours package rows against weighted item-count listings', () => {
    const key = shoppingNameKey('Chicken thighs');
    const cases = [
      ['Chicken thighs 8 pack 400 g', '400 g'],
      ['Chicken thighs 2 fillets (240 g)', '240 g'],
    ];
    for (const [name, packSize] of cases) {
      const live = { [key]: { best: { price: 6.8, name, packSize } } };
      expect(rowEstimate({ name: 'Chicken thighs', qty: '2 packs' }, { live, now })).toMatchObject({ price: 13.6, source: 'live' });
    }
  });

  it('rejects a package unit that does not match the listing package', () => {
    const key = shoppingNameKey('Chicken thighs');
    const live = { [key]: { best: { price: 6.8, name: 'Chicken thighs 8 pack', packSize: '8 pack' } } };
    const estimate = rowEstimate({ name: 'Chicken thighs', qty: '2 tins' }, { live, now });
    expect(estimate).toMatchObject({ price: null, source: 'unpriced', reason: 'unit-mismatch' });
    expect(estimate.detail).toMatch(/different quantity units/);
  });

  it('rejects legacy counted receipts for cup and spoon measures', () => {
    const shops = [{ store: 'Aldi', date: '2026-12-18', items: [{ name: 'Baked beans', price: 0.9, qty: '2' }] }];
    const receipts = receiptPrices(shops);
    for (const qty of ['2 cups', '2 tbsp']) {
      expect(rowEstimate({ name: 'Baked beans', qty }, { receipts, now }).source).not.toBe('receipt');
    }
  });

  it('uses the same package vocabulary for aliases and package counts', () => {
    const key = shoppingNameKey('Chicken thighs');
    const cases = [
      ['2 pk', 'Chicken thighs 8 pack', '8 pack'],
      ['2 packets', 'Chicken thighs 8 pack', '8 pack'],
      ['5 boxes', 'Chicken thighs 4 boxes', '4 boxes'],
      ['5 trays', 'Chicken thighs 4 trays', '4 trays'],
    ];
    for (const [qty, name, packSize] of cases) {
      const live = { [key]: { best: { price: 6.8, name, packSize } } };
      expect(rowEstimate({ name: 'Chicken thighs', qty }, { live, now })).toMatchObject({ price: 13.6, source: 'live' });
    }
  });

  it('reads plural item-pack labels without changing bare-count meaning', () => {
    expect(listingContents('8 packs', 'Chicken thighs 8 packs')).toMatchObject({ count: 8, countUnit: 'packs', countKind: 'item-pack' });
    const key = shoppingNameKey('Chicken thighs');
    for (const [name, packSize] of [['Chicken thighs 8 packs', '8 packs'], ['Chicken thighs 8 packs 400 g', '400 g']]) {
      const live = { [key]: { best: { price: 6.8, name, packSize } } };
      expect(rowEstimate({ name: 'Chicken thighs', qty: '8' }, { live, now })).toMatchObject({ price: 6.8, source: 'live' });
      expect(rowEstimate({ name: 'Chicken thighs', qty: '2 packs' }, { live, now })).toMatchObject({ price: 13.6, source: 'live' });
    }
  });
});
