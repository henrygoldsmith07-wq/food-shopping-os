import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PhotoRecognise } from '../src/components/LogCapture.jsx';
import { AppProvider } from '../src/lib/store.jsx';

const renderCapture = () => render(
  <AppProvider>
    <PhotoRecognise defaultMeal="breakfast" onDone={() => {}} />
  </AppProvider>,
);

const CaptureHarness = ({ show }) => (
  <AppProvider>{show ? <PhotoRecognise defaultMeal="breakfast" onDone={() => {}} /> : null}</AppProvider>
);

const choosePhoto = () => {
  const input = document.querySelector('input[type="file"]');
  fireEvent.change(input, {
    target: { files: [new File(['photo'], 'plate.png', { type: 'image/png' })] },
  });
};

describe('food diary photo capture pending sample work', () => {
  let originalCreateObjectURL;
  let originalRevokeObjectURL;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:plate');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('keeps a newer photo choice when an earlier sample timer finishes', () => {
    renderCapture();
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample plate' }));
    expect(screen.getByText('Preparing sample suggestions…')).toBeDefined();

    choosePhoto();
    expect(screen.getByText(/Photo added, but this offline build/i)).toBeDefined();
    const busyAfterPhoto = screen.queryByText('Preparing sample suggestions…') !== null;

    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect({
      busyAfterPhoto,
      busyAfterTimer: screen.queryByText('Preparing sample suggestions…') !== null,
      suggestionRows: screen.queryAllByLabelText(/^Grams of /).length,
      photoMessageKept: screen.queryByText(/Photo added, but this offline build/i) !== null,
      photoPreviewKept: document.querySelector('img[alt="Your meal"]')?.getAttribute('src') === 'blob:plate',
    }).toEqual({
      busyAfterPhoto: false,
      busyAfterTimer: false,
      suggestionRows: 0,
      photoMessageKept: true,
      photoPreviewKept: true,
    });
  });

  it('cancels pending sample work when the capture closes', () => {
    const { rerender } = render(<CaptureHarness show />);
    const baselineTimers = vi.getTimerCount();
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample plate' }));
    expect(vi.getTimerCount()).toBeGreaterThan(baselineTimers);

    rerender(<CaptureHarness show={false} />);
    expect(vi.getTimerCount()).toBe(baselineTimers);

    act(() => {
      vi.advanceTimersByTime(1200);
    });
  });
});
