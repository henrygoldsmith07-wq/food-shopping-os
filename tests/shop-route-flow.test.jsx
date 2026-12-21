import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import ClientRoot from '../src/app/ClientRoot.jsx';
import { resetStoreHandles } from '../src/lib/persistent-state.js';

describe('the Prices deep link in the running app', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    globalThis.IDBKeyRange = IDBKeyRange;
    resetStoreHandles();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    resetStoreHandles();
    window.history.replaceState({}, '', '/');
  });

  it('opens real evidence, then lets the shopper replace an incompatible estimate', { timeout: 20000 }, async () => {
    window.history.replaceState({}, '', '/?demo=1&shortcut=shop&view=prices');
    render(<ClientRoot />);

    expect(await screen.findByText('This list, shop by shop')).toBeTruthy();
    expect(screen.getAllByText(/Demonstration data/).length).toBeGreaterThan(0);
    expect(screen.getByText('Price evidence on your list')).toBeTruthy();
    expect(window.location.search).toBe('');

    fireEvent.click(within(document.querySelector('main')).getByRole('button', { name: 'List' }));
    expect(await screen.findByText(/The available price is for a weight/)).toBeTruthy();
    const price = screen.getByLabelText('Price of Chicken thighs');
    fireEvent.change(price, { target: { value: '9.50' } });
    expect(Number(price.value)).toBe(9.5);
    expect(screen.queryByText(/The available price is for a weight/)).toBeNull();
  });

  it('keeps the shopper’s chosen view after leaving and reopening Shop', { timeout: 20000 }, async () => {
    window.history.replaceState({}, '', '/?demo=1&shortcut=shop&view=prices');
    render(<ClientRoot />);
    expect(await screen.findByText('This list, shop by shop')).toBeTruthy();

    fireEvent.click(within(document.querySelector('main')).getByRole('button', { name: 'List' }));
    expect(await screen.findByText(/The available price is for a weight/)).toBeTruthy();
    const nav = document.querySelector('nav[aria-label="Main navigation"]');
    fireEvent.click(within(nav).getByRole('button', { name: 'Week' }));
    fireEvent.click(within(nav).getByRole('button', { name: 'List' }));

    expect(await screen.findByText(/The available price is for a weight/)).toBeTruthy();
    expect(screen.queryByText('This list, shop by shop')).toBeNull();
  });
});
