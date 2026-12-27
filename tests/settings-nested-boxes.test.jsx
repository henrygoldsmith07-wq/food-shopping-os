import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App.jsx';
import { STORAGE_KEY } from '../src/lib/state.js';

const read = (file) => readFileSync(file, 'utf8');

describe('Settings sheet keeps nested borders even (taste rule 3)', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify({ onboarded: true, name: 'Sam', day: '2026-07-28' })));
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('expands the privacy panel as a sibling of the card, not a box inside a box', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^You — profile/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const dialog = screen.getByRole('dialog', { name: 'Settings' });
    fireEvent.click(screen.getByRole('button', { name: 'Privacy, storage & deletion' }));
    const panel = dialog.querySelector('[data-privacy-panel]');
    expect(panel).toBeTruthy();
    // A card is 12px radius with 16px padding, so an inner box's radius would
    // be 12 − 16 < 0: the panel's own cards sit beside the card, never inside it.
    expect(panel.closest('.card')).toBeNull();
    expect(panel.className).not.toContain('px-5');
  });

  it('gives the boxes inside the Settings cards square corners (12 − 16 < 0)', () => {
    const storage = read('src/components/StorageHealth.jsx');
    const backend = read('src/components/BackendPanel.jsx');
    const settings = read('src/components/SettingsPanel.jsx');
    expect(storage).not.toContain('rounded-xl');
    expect(backend).not.toContain('rounded-xl border p-3');
    expect(settings).not.toContain('rounded-xl border p-4');
    expect(settings).toContain('<PrivacyPanel inline />');
    // The one nested radius that is right stays: 12px track, 4px padding, 8px buttons.
    expect(settings).toContain('rounded-xl border p-1');
    expect(settings).toContain('rounded-lg px-2 py-2');
  });
});
