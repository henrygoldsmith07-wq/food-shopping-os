import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import PantryCapture from '../src/components/PantryCapture.jsx';
import { AppProvider } from '../src/lib/store.jsx';

const renderCapture = () => render(
  <AppProvider>
    <PantryCapture />
  </AppProvider>,
);

const CaptureHarness = ({ show }) => (
  <AppProvider>{show ? <PantryCapture /> : null}</AppProvider>
);

const choosePhoto = () => {
  const input = document.querySelector('input[type="file"]');
  fireEvent.change(input, {
    target: { files: [new File(['photo'], 'shelf.png', { type: 'image/png' })] },
  });
};

describe('pantry capture pending sample work', () => {
  let originalCreateObjectURL;
  let originalRevokeObjectURL;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:shelf');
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
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample shelf' }));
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
      suggestionRows: screen.queryAllByLabelText(/^Name of item/).length,
      photoMessageKept: screen.queryByText(/Photo added, but this offline build/i) !== null,
    }).toEqual({
      busyAfterPhoto: false,
      busyAfterTimer: false,
      suggestionRows: 0,
      photoMessageKept: true,
    });
  });

  it('cancels pending sample work when the capture closes', () => {
    const { rerender } = render(<CaptureHarness show />);
    const baselineTimers = vi.getTimerCount();
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample shelf' }));
    expect(vi.getTimerCount()).toBeGreaterThan(baselineTimers);

    rerender(<CaptureHarness show={false} />);
    expect(vi.getTimerCount()).toBe(baselineTimers);

    act(() => {
      vi.advanceTimersByTime(1200);
    });
  });
});
