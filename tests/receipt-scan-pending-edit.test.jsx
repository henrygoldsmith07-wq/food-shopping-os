import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ReceiptScan from '../src/components/ReceiptScan.jsx';
import { AppProvider } from '../src/lib/store.jsx';

const mocks = vi.hoisted(() => ({ detect: vi.fn() }));

const NEW_TEXT = 'TESCO\nMILK £2.50\nTOTAL £2.50';
const OLD_TEXT = 'OLD SHOP\nOLD ITEM £9.99\nTOTAL £9.99';

const renderScanner = () => render(
  <AppProvider>
    <ReceiptScan onDone={vi.fn()} />
  </AppProvider>,
);

const startScan = () => {
  fireEvent.change(screen.getByLabelText('Receipt image'), {
    target: { files: [new File(['image'], 'receipt.png', { type: 'image/png' })] },
  });
};

const typeNewText = () => {
  const input = screen.getByLabelText('Receipt text');
  fireEvent.change(input, { target: { value: NEW_TEXT } });
  return input;
};

describe('receipt OCR input preservation', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    mocks.detect.mockReset();
    window.TextDetector = class {
      detect = () => mocks.detect();
    };
    window.createImageBitmap = vi.fn(async () => ({ close: vi.fn() }));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    delete window.TextDetector;
    delete window.createImageBitmap;
  });

  it('keeps newer typed receipt text when an earlier OCR scan succeeds', async () => {
    let finishScan;
    mocks.detect.mockImplementation(() => new Promise((resolve) => {
      finishScan = resolve;
    }));
    renderScanner();
    startScan();
    expect(screen.getByRole('status').textContent).toMatch(/Reading receipt image/);
    await waitFor(() => expect(mocks.detect).toHaveBeenCalled());
    const input = typeNewText();

    await act(async () => {
      finishScan([{ rawValue: OLD_TEXT }]);
      await Promise.resolve();
    });

    expect(input.value).toBe(NEW_TEXT);
    expect(screen.queryByRole('status')?.textContent).toMatch(/newer receipt text is kept/i);
    expect(screen.queryByText(/Receipt text recognised/)).toBeNull();
    expect(screen.queryByDisplayValue(OLD_TEXT)).toBeNull();
  });

  it('does not let an earlier OCR failure replace a newer edit', async () => {
    let failScan;
    mocks.detect.mockImplementation(() => new Promise((resolve, reject) => {
      failScan = reject;
    }));
    renderScanner();
    startScan();
    await waitFor(() => expect(mocks.detect).toHaveBeenCalled());
    const input = typeNewText();

    await act(async () => {
      failScan(new Error('old scan failed'));
      await Promise.resolve();
    });

    expect(input.value).toBe(NEW_TEXT);
    expect(screen.queryByRole('status')?.textContent).toMatch(/newer receipt text is kept/i);
    expect(screen.queryByText('old scan failed')).toBeNull();
  });
});
