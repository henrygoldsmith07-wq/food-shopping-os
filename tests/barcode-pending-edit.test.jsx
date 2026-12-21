import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import BarcodeAdd from '../src/components/BarcodeAdd.jsx';
import { AppProvider } from '../src/lib/store.jsx';

const mocks = vi.hoisted(() => ({ detect: vi.fn() }));

const renderScanner = () => render(
  <AppProvider>
    <BarcodeAdd onPick={vi.fn()} />
  </AppProvider>,
);

const startScan = () => {
  fireEvent.change(screen.getByLabelText('Barcode image'), {
    target: { files: [new File(['image'], 'barcode.png', { type: 'image/png' })] },
  });
};

const typeNewCode = () => {
  const input = screen.getByLabelText('Barcode number');
  fireEvent.change(input, { target: { value: '22222222' } });
  return input;
};

describe('barcode scan input preservation', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.detect.mockReset();
    window.BarcodeDetector = class {
      static getSupportedFormats = async () => ['ean_13', 'ean_8'];
      detect = () => mocks.detect();
    };
    window.createImageBitmap = vi.fn(async () => ({ close: vi.fn() }));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    delete window.BarcodeDetector;
    delete window.createImageBitmap;
  });

  it('keeps a newer typed barcode when an earlier scan succeeds', async () => {
    let finishScan;
    mocks.detect.mockImplementation(() => new Promise((resolve) => {
      finishScan = resolve;
    }));
    renderScanner();
    startScan();
    expect(screen.getByText('Reading barcode…')).toBeDefined();
    await waitFor(() => expect(mocks.detect).toHaveBeenCalled());
    const input = typeNewCode();

    await act(async () => {
      finishScan([{ rawValue: '11111111' }]);
      await Promise.resolve();
    });

    expect(input.value).toBe('22222222');
    expect(screen.getByRole('status').textContent).toMatch(/newer typed barcode is kept/i);
    expect(screen.getByRole('button', { name: /Scan a barcode/ }).disabled).toBe(false);
  });

  it('does not let an earlier scan failure replace a newer edit', async () => {
    let failScan;
    mocks.detect.mockImplementation(() => new Promise((resolve, reject) => {
      failScan = reject;
    }));
    renderScanner();
    startScan();
    await waitFor(() => expect(mocks.detect).toHaveBeenCalled());
    const input = typeNewCode();

    await act(async () => {
      failScan(new Error('old scan failed'));
      await Promise.resolve();
    });

    expect(input.value).toBe('22222222');
    expect(screen.getByRole('status').textContent).toMatch(/newer typed barcode is kept/i);
    expect(screen.queryByText('old scan failed')).toBeNull();
    expect(screen.getByRole('button', { name: /Scan a barcode/ }).disabled).toBe(false);
  });
});
