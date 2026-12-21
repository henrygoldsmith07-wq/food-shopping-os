import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ app: null }));

vi.mock('../src/lib/store.jsx', () => ({ useApp: () => mocks.app }));
vi.mock('../src/data/exampleWeek.js', () => ({
  DEMO_BANNER: 'Demo only',
  DEMO_LABEL: 'Demo',
  DEMO_WALKTHROUGH: [
    { title: 'Plan the week', blurb: 'Seven dinners' },
    { title: 'Shop the aisles', blurb: 'Tick what you buy' },
  ],
}));

const { default: DemoWalkthrough } = await import('../src/components/DemoWalkthrough.jsx');

describe('demo walkthrough layout', () => {
  beforeEach(() => {
    mocks.app = { isDemoMode: true, exitDemoMode: vi.fn() };
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    delete globalThis.ResizeObserver;
    document.documentElement.style.removeProperty('--demo-overlay-clearance');
  });

  it('reserves its measured height and releases the page when it unmounts', () => {
    const observer = { observe: vi.fn(), disconnect: vi.fn() };
    globalThis.ResizeObserver = class {
      constructor() { return observer; }
    };
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 480 });

    const { unmount } = render(<DemoWalkthrough onNavigate={vi.fn()} />);
    const root = document.querySelector('.demo-walkthrough');

    expect(document.documentElement.style.getPropertyValue('--demo-overlay-clearance')).toBe('496px');
    expect(observer.observe).toHaveBeenCalledWith(root);
    expect(document.querySelector('.demo-card-scroll')).toBeTruthy();

    unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
    expect(document.documentElement.style.getPropertyValue('--demo-overlay-clearance')).toBe('');
  });

  it('shows the new step instructions after Next inside the scrolled card', () => {
    render(<DemoWalkthrough onNavigate={vi.fn()} />);
    const card = document.querySelector('.demo-card-scroll');
    card.scrollTop = 120;

    fireEvent.click(screen.getByRole('button', { name: 'Next demo step' }));

    expect(card.scrollTop).toBe(0);
    expect(screen.getByText('Shop the aisles')).toBeTruthy();
  });
});
