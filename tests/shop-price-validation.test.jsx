import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider, useApp } from '../src/lib/store.jsx';
import { STORAGE_KEY, todayStamp } from '../src/lib/state.js';
import { AddItem } from '../src/components/ShopForms.jsx';
import ShoppingListRow from '../src/components/ShoppingListRow.jsx';

const DAY = todayStamp();
const seeded = {
  onboarded: true,
  name: 'Sam',
  day: DAY,
  shoppingList: [
    { id: 'milk', name: 'Milk', qty: '1 pint', price: 1.25, aisle: 'Dairy & eggs', checked: false },
  ],
  pantry: [],
  shops: [],
};

describe('shop price input validation', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded)));
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('keeps an invalid new-item price out of the list and preserves it for correction', () => {
    const onAdd = vi.fn();
    render(<AppProvider><AddItem onAdd={onAdd} /></AppProvider>);
    fireEvent.change(screen.getByLabelText('Item name'), { target: { value: 'Bread' } });
    const input = screen.getByLabelText(/^Price each/);
    fireEvent.change(input, { target: { value: '-2' } });
    fireEvent.click(screen.getByRole('button', { name: /Add item/ }));

    expect(onAdd).not.toHaveBeenCalled();
    expect(input.value).toBe('-2');
    const error = screen.getByRole('alert');
    expect(error.textContent).toMatch(/0 or more/);
    expect(error.id).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toBe(error.id);

    fireEvent.change(input, { target: { value: '2.50' } });
    fireEvent.click(screen.getByRole('button', { name: /Add item/ }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0][0]).toMatchObject({ name: 'Bread', price: 2.5 });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('does not save an invalid row edit and commits the corrected price', () => {
    let current;
    function RowProbe() {
      current = useApp();
      return <ShoppingListRow item={current.shoppingList[0]} onAisle={() => {}} onStore={() => {}} setDragging={() => {}} />;
    }
    render(<AppProvider><RowProbe /></AppProvider>);
    const input = screen.getByLabelText('Price of Milk');
    fireEvent.change(input, { target: { value: '-2' } });

    expect(current.shoppingList[0].price).toBe(1.25);
    expect(input.value).toBe('-2');
    const error = screen.getByRole('alert');
    expect(error.textContent).toMatch(/0 or more/);
    expect(error.id).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toBe(error.id);

    fireEvent.change(input, { target: { value: '2.50' } });
    expect(current.shoppingList[0].price).toBe(2.5);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('keeps blank and explicit zero prices valid', () => {
    const onAdd = vi.fn();
    render(<AppProvider><AddItem onAdd={onAdd} /></AppProvider>);
    fireEvent.change(screen.getByLabelText('Item name'), { target: { value: 'Bread' } });
    const input = screen.getByLabelText(/^Price each/);
    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Add item/ }));
    expect(onAdd.mock.calls[0][0].price).toBe(0);

    fireEvent.change(screen.getByLabelText('Item name'), { target: { value: 'Rice' } });
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Add item/ }));
    expect(onAdd.mock.calls[1][0].price).toBe(0);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
