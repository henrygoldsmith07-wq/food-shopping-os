import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { canPromptInstall, initInstallPrompt, promptInstall } from '../src/lib/install.js';

const mocks = vi.hoisted(() => ({ app: {} }));
vi.mock('../src/lib/store.jsx', () => ({ useApp: () => mocks.app }));

const { default: InstallPromptCard } = await import('../src/components/InstallPromptCard.jsx');

const promptEvent = (outcome = 'accepted') => {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = vi.fn();
  event.userChoice = Promise.resolve({ outcome });
  return event;
};

const withPrompt = () => {
  const stop = initInstallPrompt(window);
  const event = promptEvent();
  act(() => { window.dispatchEvent(event); });
  return { stop, event };
};

afterEach(async () => {
  cleanup();
  if (canPromptInstall()) await promptInstall();
  vi.restoreAllMocks();
});

describe('Install Forq card on Home', () => {
  it('stays hidden until a shop has been recorded', () => {
    mocks.app = { shops: [], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const { stop } = withPrompt();
    const { container } = render(<InstallPromptCard />);
    expect(container.textContent).toBe('');
    stop();
  });

  it('offers the install button after the first shop and replays the browser prompt', async () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const stop = initInstallPrompt(window);
    render(<InstallPromptCard />);
    expect(screen.queryByText('Install Forq')).toBeNull();
    const event = promptEvent('accepted');
    act(() => { window.dispatchEvent(event); });
    expect(screen.getByText('Install Forq')).toBeTruthy();
    expect(screen.getByText(/Add Forq to your home screen/)).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Install Forq/ })); });
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.getByText(/Installing Forq/)).toBeTruthy();
    stop();
  });

  it('hides the card when the browser prompt is dismissed', async () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const stop = initInstallPrompt(window);
    render(<InstallPromptCard />);
    const event = promptEvent('dismissed');
    act(() => { window.dispatchEvent(event); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Install Forq/ })); });
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.queryByText('Install Forq')).toBeNull();
    stop();
  });

  it('dismisses the card', () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const { stop } = withPrompt();
    render(<InstallPromptCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(mocks.app.dismissInstallPrompt).toHaveBeenCalledOnce();
    stop();
  });

  it('stays hidden once dismissed or already installed', () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: true, dismissInstallPrompt: vi.fn() };
    const { stop } = withPrompt();
    const dismissed = render(<InstallPromptCard />);
    expect(dismissed.container.textContent).toBe('');
    cleanup();
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const original = window.matchMedia;
    window.matchMedia = () => ({ matches: true });
    try {
      const installed = render(<InstallPromptCard />);
      expect(installed.container.textContent).toBe('');
    } finally {
      window.matchMedia = original;
    }
    stop();
  });

  it('shows the Share hint on iPhone when the browser offers no prompt', () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const original = window.navigator.userAgent;
    Object.defineProperty(window.navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', configurable: true });
    try {
      render(<InstallPromptCard />);
      expect(screen.getByText(/tap Share, then Add to Home Screen/)).toBeTruthy();
      expect(screen.queryByRole('button', { name: /Install Forq/ })).toBeNull();
    } finally {
      Object.defineProperty(window.navigator, 'userAgent', { value: original, configurable: true });
    }
  });

  it('stays hidden on a desktop browser that offers no install prompt', () => {
    mocks.app = { shops: [{ id: 's1' }], installPromptDismissed: false, dismissInstallPrompt: vi.fn() };
    const { container } = render(<InstallPromptCard />);
    expect(container.textContent).toBe('');
  });
});
