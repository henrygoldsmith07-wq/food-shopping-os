import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';
import PlanRow from '../src/components/PlanRow.jsx';
import { STORAGE_KEY } from '../src/lib/state.js';

vi.setConfig({ testTimeout: 15_000 });

const read = (file) => readFileSync(file, 'utf8');

beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify({ onboarded: true, name: 'Sam', day: '2026-07-28' })));
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const openSettings = () => {
  fireEvent.click(screen.getByRole('button', { name: /^You — profile/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
  return screen.getByRole('dialog', { name: 'Settings' });
};

describe('the plan row in Settings', () => {
  it('links to the pricing page from inside the app', () => {
    render(<PlanRow />);
    const link = screen.getByRole('link', { name: /See plans/ });
    expect(link.getAttribute('href')).toBe('/pricing');
    expect(screen.getByText('Forq is free')).toBeTruthy();
    expect(screen.getByText(/planned, not on sale yet/)).toBeTruthy();
  });

  it('shows the plans link inside the real Settings sheet', () => {
    render(<App />);
    const sheet = openSettings();
    expect(within(sheet).getByText('Plan')).toBeTruthy();
    const link = within(sheet).getByRole('link', { name: /See plans/ });
    expect(link.getAttribute('href')).toBe('/pricing');
  });

  it('is wired into Settings and invents no price', () => {
    expect(read('src/components/SettingsPanel.jsx')).toContain('<PlanRow />');
    const row = read('src/components/PlanRow.jsx');
    expect(row).not.toMatch(/£\s?\d|per month|\/mo|savings|guaranteed/i);
  });
});
