import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ app: null }));

vi.mock('../src/lib/store.jsx', () => ({ useApp: () => mocks.app }));
vi.mock('../src/lib/setup.js', () => ({
  setupProgress: () => ({ done: 0, total: 0, complete: true }),
}));
vi.mock('../src/lib/cloud.js', () => ({ hasQueuedCloud: () => false }));

const { default: AppHeader } = await import('../src/components/AppHeader.jsx');

describe('app header sync status', () => {
  beforeEach(() => {
    mocks.app = {
      name: 'Henry',
      cloudStatus: {
        kind: 'disabled',
        message: 'Saved on this device. Cloud sync is not available on this server.',
      },
      hasTool: () => false,
      streak: 0,
      xp: 0,
      level: { level: 1 },
    };
  });

  afterEach(cleanup);

  it('announces the status as text without a prohibited label on a generic div', () => {
    render(<AppHeader tab="shop" onProfile={vi.fn()} onGuidance={vi.fn()} />);

    const status = screen.getByRole('status');
    expect(status.textContent).toBe(mocks.app.cloudStatus.message);
    expect(status.getAttribute('aria-label')).toBeNull();
    expect(status.classList.contains('sr-only')).toBe(true);
  });
});
