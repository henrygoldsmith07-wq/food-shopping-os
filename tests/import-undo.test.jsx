import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act, waitFor } from '@testing-library/react';
import App from '../src/App.jsx';

/**
 * A CSV import of several trips used to push one undo step per trip, so
 * reverting a 12-trip file took 12 presses of Ctrl+Z. An import is one
 * operation: one undo must revert every trip it wrote — and leave no stale
 * batch state behind for whatever comes next.
 */
describe('import undo batching', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  const onboard = () => {
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Sam' } });
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Start using Forq'));
  };

  const importReceipts = async (rows) => {
    // The merged app navigates by journey stage, not a Home/Shop tab pair: the
    // shopping list is the "List" tab, and a nav button is named by the label it
    // shows — the same word its segment chip uses, so the nav and the screen have
    // to be told apart below.
    fireEvent.click(within(document.querySelector('nav')).getByRole('button', { name: 'List' }));
    // The import button lives on the list segment; a previous step may have
    // left the tab on its history segment. The segment chips render label
    // text inside a span, so match the chip button by its full text — and take
    // the one inside the screen, not the nav button of the same name.
    const listChip = screen.getAllByText('List')
      .find((el) => el.closest('button') && !el.closest('nav'));
    fireEvent.click(listChip.closest('button'));
    fireEvent.click(screen.getByText('Import receipts'));
    const dialog = document.querySelector('[role="dialog"]');
    fireEvent.change(within(dialog).getByLabelText('Receipt CSV'), {
      target: { value: ['date,store,item,qty,price', ...rows].join('\n') },
    });
    fireEvent.click(within(dialog).getByText(/Import \d+ items? from \d+ trips?/));
    fireEvent.click(within(dialog).getByLabelText('Close'));
    // The sheet animates closed and unmounts its content a tick later. Let
    // that timer fire — reopening before it does shows the previous import's
    // success card, which no real user can hit (they can't outpace 200ms).
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 250)); });
  };

  const shopHistory = () => {
    fireEvent.click(screen.getByText('Shops'));
    return document.body.textContent;
  };

  it('reverts a multi-trip import with a single undo', async () => {
    render(<App />);
    onboard();
    await importReceipts(['2026-08-03,Tesco,Bread,1,1.35', '2026-08-03,Tesco,Milk,1,1.10', '2026-08-01,Aldi,Pasta,1,0.85']);

    let text = shopHistory();
    expect(text.includes('Aldi') && text.includes('Tesco')).toBe(true);
    expect(JSON.parse(localStorage.getItem('forq-state-v2')).shops).toHaveLength(2);

    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });

    // One undo, both trips gone — the checkpoint is the post-onboarding state,
    // so the app itself (not onboarding) is what you come back to.
    text = shopHistory();
    expect(text.includes('No shops recorded')).toBe(true);
    const persisted = JSON.parse(localStorage.getItem('forq-state-v2'));
    expect(persisted.shops).toHaveLength(0);
    expect(persisted.onboarded).toBe(true);
  });

  it('leaves no stale batch behind: a second import undoes cleanly too', async () => {
    render(<App />);
    onboard();
    await importReceipts(['2026-08-03,Tesco,Bread,1,1.35', '2026-08-03,Tesco,Milk,1,1.10']);
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(shopHistory().includes('No shops recorded')).toBe(true);

    await importReceipts(['2026-08-01,Aldi,Pasta,1,0.85']);
    expect(JSON.parse(localStorage.getItem('forq-state-v2')).shops).toHaveLength(1);
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(shopHistory().includes('No shops recorded')).toBe(true);
    expect(JSON.parse(localStorage.getItem('forq-state-v2')).shops).toHaveLength(0);
  });

  it('keeps a restricted CSV draft without claiming a refused import', async () => {
    render(<App />);
    onboard();
    const storageKey = 'forq-state-v2';
    const current = JSON.parse(localStorage.getItem(storageKey));
    const member = {
      id: 'member-csv-permission-test', name: 'Alex', portions: 1, diets: [], role: 'child',
      permissions: { shopping: true, pantry: false, recipes: true, health: false }, notifications: true,
    };
    const next = { ...current, members: [member], activeMemberId: member.id };
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new StorageEvent('storage', { key: storageKey, newValue: JSON.stringify(next) }));

    // Let the real pantry gate prove that the asynchronous profile adoption
    // finished before opening the import surface.
    fireEvent.click(within(document.querySelector('nav')).getByRole('button', { name: 'Week' }));
    fireEvent.click(screen.getByText('Open pantry →'));
    const pantryDialog = document.querySelector('[role="dialog"]');
    await within(pantryDialog).findByText(/Pantry editing is off/);
    fireEvent.click(within(pantryDialog).getByLabelText('Close'));

    fireEvent.click(within(document.querySelector('nav')).getByRole('button', { name: 'List' }));
    fireEvent.click(screen.getByText('Import receipts'));
    const dialog = [...document.querySelectorAll('[role="dialog"]')]
      .find((entry) => entry.querySelector('h2')?.textContent === 'Import past receipts');
    fireEvent.change(within(dialog).getByLabelText('Receipt CSV'), {
      target: { value: 'date,store,item,qty,price\n2026-08-03,Tesco,Bread,1,1.35' },
    });
    const importButton = within(dialog).getByRole('button', { name: /^Import / });
    const initial = {
      disabled: importButton.disabled,
      explains: Boolean(within(dialog).queryByText(/Pantry editing is off/)),
    };

    fireEvent.click(importButton);
    const persisted = JSON.parse(localStorage.getItem(storageKey));
    expect({
      ...initial,
      imported: Boolean(within(dialog).queryByText(/Imported 1 item/)),
      shops: persisted.shops.length,
      draftKept: (within(dialog).queryByLabelText('Receipt CSV')?.value || '').includes('Bread'),
    }).toEqual({
      disabled: true,
      explains: true,
      imported: false,
      shops: 0,
      draftKept: true,
    });
  });

  it('keeps the CSV draft and explains a rejected file read, then allows a readable retry', async () => {
    render(<App />);
    onboard();
    fireEvent.click(within(document.querySelector('nav')).getByRole('button', { name: 'List' }));
    fireEvent.click(screen.getByText('Import receipts'));
    const dialog = [...document.querySelectorAll('[role="dialog"]')]
      .find((entry) => entry.querySelector('h2')?.textContent === 'Import past receipts');
    const textarea = within(dialog).getByLabelText('Receipt CSV');
    const input = within(dialog).getByLabelText('Choose receipt CSV file');
    const draft = 'date,store,item,qty,price\n2026-08-03,Tesco,Bread,1,1.35';
    const fileWithText = (read) => {
      const file = new File(['placeholder'], 'receipt.csv', { type: 'text/csv' });
      Object.defineProperty(file, 'text', { value: read });
      return file;
    };

    fireEvent.change(textarea, { target: { value: draft } });
    let rejectRead;
    const pendingRead = new Promise((resolve, reject) => { rejectRead = reject; });
    fireEvent.change(input, { target: { files: [fileWithText(() => pendingRead)] } });
    await act(async () => {
      rejectRead(new Error('read denied'));
      await pendingRead.catch(() => {});
    });

    const error = await within(dialog).findByText(/could not be read/i);
    expect(textarea.value).toBe(draft);
    expect(within(dialog).queryByText(/Imported /)).toBeNull();
    expect(JSON.parse(localStorage.getItem('forq-state-v2')).shops).toHaveLength(0);
    expect(textarea.getAttribute('aria-describedby') || '').toContain(error.id);
    const choose = within(dialog).getByRole('button', { name: /Choose a \.csv file/ });
    expect(choose.getAttribute('aria-describedby') || '').toContain(error.id);
    expect(choose.disabled).toBe(false);

    let resolveRetry;
    const retryRead = new Promise((resolve) => { resolveRetry = resolve; });
    fireEvent.change(input, { target: { files: [fileWithText(() => retryRead)] } });
    await act(async () => {
      resolveRetry('date,store,item,qty,price\n2026-08-03,Tesco,Milk,1,1.10');
      await retryRead;
    });
    await waitFor(() => expect(textarea.value).toContain('Milk'));
    expect(within(dialog).queryByText(/could not be read/i)).toBeNull();
  });

  it('keeps a newer manual CSV edit when a slow file read finishes', async () => {
    render(<App />);
    onboard();
    fireEvent.click(within(document.querySelector('nav')).getByRole('button', { name: 'List' }));
    fireEvent.click(screen.getByText('Import receipts'));
    const dialog = [...document.querySelectorAll('[role="dialog"]')]
      .find((entry) => entry.querySelector('h2')?.textContent === 'Import past receipts');
    const textarea = within(dialog).getByLabelText('Receipt CSV');
    const input = within(dialog).getByLabelText('Choose receipt CSV file');
    const originalDraft = 'date,store,item,qty,price\n2026-08-03,Tesco,Bread,1,1.35';
    const manualDraft = 'date,store,item,qty,price\n2026-08-03,Tesco,Milk,1,1.10';
    const fileDraft = 'date,store,item,qty,price\n2026-08-03,Tesco,Eggs,1,2.45';
    const file = new File(['placeholder'], 'receipt.csv', { type: 'text/csv' });
    let resolveRead;
    const pendingRead = new Promise((resolve) => { resolveRead = resolve; });
    Object.defineProperty(file, 'text', { value: () => pendingRead });

    fireEvent.change(textarea, { target: { value: originalDraft } });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(textarea.getAttribute('aria-busy')).toBe('true'));
    fireEvent.change(textarea, { target: { value: manualDraft } });
    await act(async () => {
      resolveRead(fileDraft);
      await pendingRead;
    });
    await waitFor(() => expect(textarea.getAttribute('aria-busy')).toBe('false'));

    expect(textarea.value).toBe(manualDraft);
    const notice = await within(dialog).findByText(/newer CSV edit is kept/i);
    expect(textarea.getAttribute('aria-describedby') || '').toContain(notice.id);
    expect(within(dialog).queryByText(/Imported /)).toBeNull();
    expect(JSON.parse(localStorage.getItem('forq-state-v2')).shops).toHaveLength(0);
  });
});
