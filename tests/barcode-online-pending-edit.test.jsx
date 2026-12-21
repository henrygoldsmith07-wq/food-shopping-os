import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import BarcodeAdd from '../src/components/BarcodeAdd.jsx';
import { AppProvider } from '../src/lib/store.jsx';

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));

const renderScanner = () => render(
  <AppProvider>
    <BarcodeAdd onPick={vi.fn()} />
  </AppProvider>,
);

const resolveUnknownBarcode = (value = '99999999') => {
  const input = screen.getByLabelText('Barcode number');
  fireEvent.change(input, { target: { value } });
  fireEvent.keyDown(input, { key: 'Enter' });
  return input;
};

const onlineButton = () => screen.getByRole('button', {
  name: /Find product data and observed prices online|Checking Open Food Facts/,
});

const startOnlineLookup = async () => {
  resolveUnknownBarcode();
  fireEvent.click(onlineButton());
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(1));
};

describe('barcode online lookup input preservation', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.fetch.mockReset();
    vi.stubGlobal('fetch', mocks.fetch);
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('keeps a newer barcode and re-enables retry when an earlier lookup succeeds', async () => {
    let finishLookup;
    mocks.fetch.mockImplementation(() => new Promise((resolve) => {
      finishLookup = resolve;
    }));
    renderScanner();
    await startOnlineLookup();
    expect(onlineButton().disabled).toBe(true);

    const input = screen.getByLabelText('Barcode number');
    fireEvent.change(input, { target: { value: '88888888' } });

    expect(input.value).toBe('88888888');
    expect(onlineButton().disabled).toBe(false);

    await act(async () => {
      finishLookup({
        ok: true,
        json: async () => ({ product: { name: 'Old product', brand: 'Old brand' }, prices: [] }),
      });
      await Promise.resolve();
    });

    expect(input.value).toBe('88888888');
    expect(screen.queryByText('Old product')).toBeNull();
    expect(onlineButton().disabled).toBe(false);
  });

  it('does not let an earlier lookup failure replace a newer edit or block retry', async () => {
    let finishLookup;
    mocks.fetch.mockImplementation(() => new Promise((resolve) => {
      finishLookup = resolve;
    }));
    renderScanner();
    await startOnlineLookup();

    const input = screen.getByLabelText('Barcode number');
    fireEvent.change(input, { target: { value: '77777777' } });

    expect(input.value).toBe('77777777');
    expect(onlineButton().disabled).toBe(false);

    await act(async () => {
      finishLookup({
        ok: false,
        json: async () => ({ error: 'old lookup failed' }),
      });
      await Promise.resolve();
    });

    expect(input.value).toBe('77777777');
    expect(screen.queryByText('old lookup failed')).toBeNull();
    expect(onlineButton().disabled).toBe(false);
  });
});
