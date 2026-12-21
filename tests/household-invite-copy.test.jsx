import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  app: { cloudStatus: { kind: 'ready' } },
  createHouseholdInvitation: vi.fn(),
  acceptHouseholdInvitation: vi.fn(),
  writeText: vi.fn(),
}));

vi.mock('../src/lib/store.jsx', () => ({ useApp: () => mocks.app }));
vi.mock('../src/lib/cloud.js', () => ({
  createHouseholdInvitation: mocks.createHouseholdInvitation,
  acceptHouseholdInvitation: mocks.acceptHouseholdInvitation,
}));

const { default: HouseholdInvites } = await import('../src/components/HouseholdInvites.jsx');

describe('household invitation copy confirmation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createHouseholdInvitation.mockResolvedValue({
      token: 'a'.repeat(40),
      expiresInHours: 168,
    });
    mocks.writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: mocks.writeText },
    });
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('announces the copy and lets the person dismiss the confirmation', async () => {
    render(<HouseholdInvites />);

    fireEvent.change(screen.getByLabelText('Invitee email'), {
      target: { value: 'person@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create invitation' }));
    expect(await screen.findByLabelText('Invitation token')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Copy token' }));
    expect(mocks.writeText).toHaveBeenCalledWith('a'.repeat(40));
    expect(await screen.findByText('Invitation token copied.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Invitation token copied.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Copy token' })).toBeTruthy();
  });
});
