import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShoppingSession } from '../src/lib/shopping-session.js';
import ShopBasket from '../src/components/ShopBasket.jsx';

const baseProps = {
  basket: { projected: 40, total: 40, saved: 0, priced: 3, unpriced: 0, spent: 20, left: 10, over: false },
  ticked: 0,
  visibleList: [],
  shoppingMode: false,
  isOnline: true,
  setSheet: vi.fn(),
  onOpenPantry: null,
  app: {
    weeklyBudget: 60,
    pantry: [],
    shoppingPreferences: {},
    setShoppingPreferences: vi.fn(),
    shoppingInsights: {},
    shops: [{ id: 'h1', store: 'Tesco', total: 42.5, items: [{ name: 'Milk' }, { name: 'Bread' }], pantryReconciled: true }],
  },
};

describe('shop recorded confirmation', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => cleanup());

  it('marks the trip finished only when a ticked count is passed', () => {
    const { result } = renderHook(() => useShoppingSession());
    expect(result.current.finished).toBeNull();
    act(() => result.current.start('Tesco'));
    act(() => result.current.stop());
    expect(result.current.finished).toBeNull();
    act(() => result.current.stop(3));
    expect(result.current.finished).toEqual({ ticked: 3 });
    act(() => result.current.clearFinished());
    expect(result.current.finished).toBeNull();
    act(() => result.current.stop(2));
    act(() => result.current.start('Aldi'));
    expect(result.current.finished).toBeNull();
  });

  it('confirms the recorded shop on the list view and dismisses', () => {
    const clearFinished = vi.fn();
    render(<ShopBasket {...baseProps} shoppingSession={{ active: false, stop: vi.fn(), finished: { ticked: 2 }, clearFinished }} />);
    expect(screen.getByText('Shop recorded')).toBeTruthy();
    expect(screen.getByText('£42.50 at Tesco · 2 items')).toBeTruthy();
    expect(screen.getByText('Counted in your spending, budget and pantry.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(clearFinished).toHaveBeenCalledOnce();
  });

  it('says spending and budget only when the pantry was not reconciled', () => {
    render(<ShopBasket {...baseProps} app={{ ...baseProps.app, shops: [{ id: 'h2', store: '', total: 12, items: [{ name: 'Eggs' }], pantryReconciled: false }] }} shoppingSession={{ active: false, stop: vi.fn(), finished: { ticked: 1 }, clearFinished: vi.fn() }} />);
    expect(screen.getByText('£12.00 · 1 item')).toBeTruthy();
    expect(screen.getByText('Counted in your spending and budget.')).toBeTruthy();
  });

  it('stays hidden until a shop is finished', () => {
    render(<ShopBasket {...baseProps} shoppingSession={{ active: false, stop: vi.fn(), finished: null, clearFinished: vi.fn() }} />);
    expect(screen.queryByText('Shop recorded')).toBeNull();
  });
});
