import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  canPromptInstall, initInstallPrompt, isIos, isStandalone, promptInstall, subscribeInstall,
} from '../src/lib/install.js';
import InstallAppRow from '../src/components/InstallAppRow.jsx';

afterEach(async () => {
  cleanup();
  if (canPromptInstall()) await promptInstall();
  vi.restoreAllMocks();
});

const promptEvent = (outcome = 'accepted') => {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = vi.fn();
  event.userChoice = Promise.resolve({ outcome });
  return event;
};

describe('install prompt plumbing', () => {
  it('captures beforeinstallprompt, prompts once and reports the choice', async () => {
    const win = new EventTarget();
    const stop = initInstallPrompt(win);
    expect(canPromptInstall()).toBe(false);
    const event = promptEvent('accepted');
    win.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(canPromptInstall()).toBe(true);
    const outcome = await promptInstall();
    expect(outcome).toBe('accepted');
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(canPromptInstall()).toBe(false);
    expect(await promptInstall()).toBe('unavailable');
    stop();
  });

  it('returns unavailable instead of throwing when the browser prompt rejects', async () => {
    const win = new EventTarget();
    const stop = initInstallPrompt(win);
    const event = promptEvent('accepted');
    event.userChoice = Promise.reject(new Error('blocked'));
    win.dispatchEvent(event);
    expect(await promptInstall()).toBe('unavailable');
    expect(canPromptInstall()).toBe(false);
    stop();
  });

  it('returns unavailable when prompt() throws', async () => {
    const win = new EventTarget();
    const stop = initInstallPrompt(win);
    const event = promptEvent('accepted');
    event.prompt = () => { throw new Error('not allowed'); };
    win.dispatchEvent(event);
    expect(await promptInstall()).toBe('unavailable');
    stop();
  });

  it('clears the prompt when the app is installed', () => {
    const win = new EventTarget();
    const stop = initInstallPrompt(win);
    win.dispatchEvent(promptEvent());
    expect(canPromptInstall()).toBe(true);
    win.dispatchEvent(new Event('appinstalled'));
    expect(canPromptInstall()).toBe(false);
    stop();
  });

  it('notifies subscribers when the prompt arrives', () => {
    const win = new EventTarget();
    const stop = initInstallPrompt(win);
    const listener = vi.fn();
    const unsubscribe = subscribeInstall(listener);
    win.dispatchEvent(promptEvent());
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
    win.dispatchEvent(promptEvent());
    expect(listener).toHaveBeenCalledOnce();
    stop();
  });

  it('detects standalone and iOS', () => {
    expect(isStandalone({ matchMedia: () => ({ matches: true }), navigator: {} })).toBe(true);
    expect(isStandalone({ matchMedia: () => ({ matches: false }), navigator: { standalone: true } })).toBe(true);
    expect(isStandalone({ matchMedia: () => ({ matches: false }), navigator: {} })).toBe(false);
    expect(isIos({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' } })).toBe(true);
    expect(isIos({ navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14)' } })).toBe(false);
    expect(isIos({ navigator: { userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 } })).toBe(true);
  });
});

describe('Install Forq row', () => {
  it('shows the browser hint when no install prompt is available', () => {
    render(<InstallAppRow />);
    expect(screen.getByText('Install Forq')).toBeTruthy();
    expect(screen.getByText(/choose Install app or Add to Home Screen/)).toBeTruthy();
  });

  it('offers the install button once the browser fires the prompt', async () => {
    const stop = initInstallPrompt(window);
    render(<InstallAppRow />);
    const event = promptEvent('accepted');
    act(() => { window.dispatchEvent(event); });
    const button = screen.getByRole('button', { name: /Install Forq/ });
    await act(async () => { fireEvent.click(button); });
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.getByText(/Installing Forq/)).toBeTruthy();
    stop();
  });

  it('renders nothing when already installed', () => {
    const original = window.matchMedia;
    window.matchMedia = () => ({ matches: true });
    try {
      const { container } = render(<InstallAppRow />);
      expect(container.textContent).toBe('');
    } finally {
      window.matchMedia = original;
    }
  });
});
