import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider, useApp } from '../src/lib/store.jsx';
import { STORAGE_KEY, todayStamp } from '../src/lib/state.js';
import { FinishShop } from '../src/components/ShopForms.jsx';

const DAY = todayStamp();
const unpriced = { id: 'l1', name: 'Mystery produce', qty: '1', price: 0, checked: true };
const priced = { id: 'l2', name: 'Milk', qty: '1 pint', price: 2.5, checked: true };

function renderFinish(items) {
  const onDone = vi.fn();
  let currentApp;
  function Probe() {
    currentApp = useApp();
    return <FinishShop items={items} onDone={onDone} />;
  }
  render(<AppProvider><Probe /></AppProvider>);
  return { onDone, app: () => currentApp };
}

describe('FinishShop total validation', () => {
  beforeEach(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      onboarded: true,
      name: 'Sam',
      day: DAY,
      shoppingList: [unpriced, priced],
      pantry: [],
      shops: [],
    }));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('keeps an unpriced trip open until a total is explicitly entered, including an intentional zero', () => {
    const { onDone, app } = renderFinish([unpriced]);
    const input = screen.getByLabelText(/Total paid/);
    expect(input.value).toBe('');

    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/enter the total/i);
    expect(input.value).toBe('');
    expect(app().shops).toHaveLength(0);

    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(app().shops[0].total).toBe(0);
  });

  it('does not record a trip with no ticked rows', () => {
    const { onDone, app } = renderFinish([{ ...unpriced, checked: false }]);
    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/tick at least one item/i);
    expect(app().shops).toHaveLength(0);
  });

  it('preserves an invalid entry for correction and records the corrected total', () => {
    const { onDone, app } = renderFinish([priced]);
    const input = screen.getByLabelText(/Total paid/);
    fireEvent.change(input, { target: { value: '-2' } });
    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));

    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/valid total/i);
    expect(input.value).toBe('-2');
    expect(app().shops).toHaveLength(0);

    fireEvent.change(input, { target: { value: '3.75' } });
    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(app().shops[0].total).toBe(3.75);
  });

  it('associates total validation errors with Total paid and clears the association on correction', () => {
    const { onDone } = renderFinish([unpriced]);
    const input = screen.getByLabelText(/Total paid/);
    const record = screen.getByRole('button', { name: /Record this shop/ });

    fireEvent.click(record);
    let alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/enter the total/i);
    expect(alert.id).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toBe(alert.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    fireEvent.change(input, { target: { value: '-2' } });
    fireEvent.click(record);
    alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/valid total/i);
    expect(input.getAttribute('aria-describedby')).toBe(alert.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.value).toBe('-2');
    expect(onDone).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '3.75' } });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('keeps the no-ticked-rows alert separate from Total paid validation', () => {
    renderFinish([{ ...unpriced, checked: false }]);
    const input = screen.getByLabelText(/Total paid/);
    fireEvent.click(screen.getByRole('button', { name: /Record this shop/ }));

    expect(screen.getByRole('alert').textContent).toMatch(/tick at least one item/i);
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });
});
