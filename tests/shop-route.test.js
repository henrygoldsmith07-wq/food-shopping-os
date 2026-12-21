import { describe, expect, it } from 'vitest';
import { readShopRoute } from '../src/lib/shop-route.js';

describe('shop deep links', () => {
  it('reads the existing shop shortcut and the Prices view together with demo mode', () => {
    expect(readShopRoute('?demo=1&shortcut=shop&view=prices')).toEqual({
      tab: 'shop', shopView: 'prices', clean: true,
    });
  });

  it('falls back to List for unknown views and keeps conditional Stores closed', () => {
    expect(readShopRoute('?shortcut=shop&view=nope').shopView).toBe('list');
    expect(readShopRoute('?shortcut=shop&view=stores').shopView).toBe('list');
    expect(readShopRoute('?shortcut=plan&view=prices')).toEqual({
      tab: 'plan', shopView: 'list', clean: true,
    });
  });

  it('does not invent a route for an unknown shortcut', () => {
    expect(readShopRoute('?shortcut=shop%2Fprices&view=prices')).toEqual({
      tab: undefined, shopView: 'list', clean: false,
    });
  });
});
