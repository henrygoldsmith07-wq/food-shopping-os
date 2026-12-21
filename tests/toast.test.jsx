import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import Toast from '../src/components/Toast.jsx';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('readable toast notices', () => {
  it('announces without stealing focus and dismisses after the reading window', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(<Toast message="Saved" onDismiss={onDismiss} />);
    const status = screen.getByRole('status');
    const dismiss = screen.getByRole('button', { name: 'Dismiss notification' });
    expect(document.activeElement).not.toBe(dismiss);
    expect(dismiss.className).toContain('h-11');
    expect(dismiss.className).toContain('w-11');
    expect(dismiss.style.color).toBe('inherit');

    act(() => vi.advanceTimersByTime(7999));
    expect(screen.getByRole('status')).toBe(status);
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('status')).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('pauses while hovered and resumes with the remaining time', () => {
    vi.useFakeTimers();
    render(<Toast message="Removed" seconds={1} />);
    const status = screen.getByRole('status');
    act(() => vi.advanceTimersByTime(600));
    fireEvent.mouseEnter(status);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status')).toBe(status);
    fireEvent.mouseLeave(status);
    act(() => vi.advanceTimersByTime(399));
    expect(screen.getByRole('status')).toBe(status);
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('pauses while keyboard focus is inside', () => {
    vi.useFakeTimers();
    render(<Toast message="Removed" seconds={1} />);
    const status = screen.getByRole('status');
    fireEvent.focus(status);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status')).toBe(status);
    fireEvent.blur(status, { relatedTarget: document.body });
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('keeps errors until dismissed and keeps undo available', () => {
    vi.useFakeTimers();
    const onUndo = vi.fn();
    const onDismiss = vi.fn();
    render(<Toast message="Could not save" persistent onUndo={onUndo} onDismiss={onDismiss} />);
    expect(screen.getByRole('alert')).toBeDefined();
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole('alert')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
