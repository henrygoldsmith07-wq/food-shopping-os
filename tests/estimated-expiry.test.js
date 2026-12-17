import { describe, expect, it } from 'vitest';
import { confirmedExpiry } from '../src/lib/estimated-expiry.js';
import { reconcilePurchase } from '../src/lib/pantry-intelligence.js';

describe('pantry pack dates', () => {
  it('rejects guesses and invalid dates, including calendar rollovers', () => {
    expect(confirmedExpiry({ expiry: '2026-12-01', expiryEstimated: true })).toBeNull();
    expect(confirmedExpiry({ expiry: '2026-02-29' })).toBeNull();
    expect(confirmedExpiry({ expiry: '2028-02-29' })).toBe('2028-02-29');
  });

  it('does not turn a purchase day into a use-by warning', () => {
    const { pantry } = reconcilePurchase([], [{ name: 'Salmon fillets', qty: '2' }],
      { date: '2026-11-29', today: '2026-11-29' });
    expect(pantry[0].purchaseDate).toBe('2026-11-29');
    expect(pantry[0].expiry).toBeFalsy();
  });

  it('never overwrites a typed date, and a merge keeps the real date unflagged', () => {
    const dated = reconcilePurchase([], [
      { name: 'Salmon fillets', qty: '2', expiry: '2026-12-10' },
    ], { date: '2026-11-29', today: '2026-11-29', idFactory: () => 'p1' }).pantry;
    expect(dated[0].expiry).toBe('2026-12-10');
    expect(dated[0].expiryEstimated).toBeFalsy();

    const merged = reconcilePurchase(dated, [
      { name: 'Salmon fillets', qty: '1' },
    ], { date: '2026-11-30', today: '2026-11-30', idFactory: () => 'p2' }).pantry;
    const row = merged.find((item) => item.name === 'Salmon fillets');
    expect(row.expiry).toBe('2026-12-10');
    expect(row.expiryEstimated).toBeFalsy();
  });
});
