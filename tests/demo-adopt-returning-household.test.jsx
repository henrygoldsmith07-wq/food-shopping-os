import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import ClientRoot from '../src/app/ClientRoot.jsx';
import { resetStoreHandles, writePointer, writeSnapshot } from '../src/lib/persistent-state.js';
import { EMPTY_STATE, STATE_VERSION, STORAGE_KEY, todayStamp } from '../src/lib/state.js';

/**
 * The /demo page's "Start my kitchen from this week" link lands on
 * `/?demo=1&adopt=1`. A returning household keeps its canonical record in
 * IndexedDB, so the synchronous first paint is an empty kitchen; the adoption
 * must wait for that record before it merges, or it replaces the real plan,
 * pantry, name, household size and budget with the demo's.
 */
describe('adopting the demo week as a returning household', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    globalThis.IDBKeyRange = IDBKeyRange;
    resetStoreHandles();
    window.history.replaceState({}, '', '/');
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    resetStoreHandles();
    window.history.replaceState({}, '', '/');
  });

  it('keeps the real plan, name and pantry when the deep link adopts', { timeout: 20000 }, async () => {
    const day = todayStamp();
    const written = await writeSnapshot({
      ...EMPTY_STATE,
      schemaVersion: STATE_VERSION,
      onboarded: true,
      name: 'Alex',
      household: 4,
      weeklyBudget: 120,
      day,
      plan: { [day]: { dinner: 'veg-chilli' } },
      pantry: [{ id: 'p-real', name: 'Eggs', qty: '6', cat: 'Fresh', location: 'Fridge' }],
    }, { schemaVersion: STATE_VERSION });
    // An IndexedDB install keeps only a pointer in localStorage — the
    // synchronous first paint is an empty kitchen.
    writePointer({ schemaVersion: STATE_VERSION, seq: written.seq, savedAt: Date.now() });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    window.history.replaceState({}, '', '/?demo=1&adopt=1');
    render(<ClientRoot />);

    await waitFor(() => expect(screen.getByText('Your week is planned')).toBeTruthy());
    // The real dinner planned for today was kept, not replaced by the demo's.
    expect(screen.getByText(/kept your 1 planned meal/)).toBeTruthy();
    // The household's own name survived (the demo patch would have set 'you').
    expect(screen.getByText(/Alex/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Review your plan' }));
    expect(screen.getAllByText('Smoky Three-Bean Chilli').length).toBeGreaterThan(0);
  });
});
