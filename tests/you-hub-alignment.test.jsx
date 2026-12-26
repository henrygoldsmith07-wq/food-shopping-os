import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App.jsx';
import { STORAGE_KEY } from '../src/lib/state.js';

const source = readFileSync('src/components/ProfileTab.jsx', 'utf8');

describe('You hub rows share one icon rail (taste rule 1)', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify({ onboarded: true, name: 'Sam', day: '2026-07-28' })));
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('puts every tappable hub card icon in the right-hand column, never above the label', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^You — profile/ }));
    const dialog = screen.getByRole('dialog', { name: 'You' });
    const cards = [...dialog.querySelectorAll('[data-profile-card][role="button"]')];
    expect(cards.length).toBeGreaterThanOrEqual(4);
    for (const card of cards) {
      const key = card.dataset.profileCard;
      const row = card.firstElementChild;
      expect(row.tagName.toLowerCase(), key).toBe('div');
      expect(row.className, key).toContain('flex');
      expect(row.className, key).toContain('items-center');
      expect(row.className, key).toContain('justify-between');
      expect(row.firstElementChild.tagName.toLowerCase(), key).toBe('div');
      expect(row.firstElementChild.className, key).toContain('min-w-0');
      expect(row.lastElementChild.tagName.toLowerCase(), key).toBe('svg');
    }
  });

  it('keeps Preferences, Health and Exercise on the same full-width row as Guidance', () => {
    for (const key of ['preferences', 'health', 'exercise']) {
      const start = source.indexOf(`data-profile-card="${key}"`);
      expect(start, key).toBeGreaterThan(-1);
      const block = source.slice(start, source.indexOf('</Card>', start));
      expect(block, key).toContain('flex items-center justify-between gap-3');
      expect(block, key).toContain('min-w-0');
      expect(block.indexOf('min-w-0'), key).toBeLessThan(block.search(/<(SlidersHorizontal|HeartPulse|Dumbbell) /));
    }
    // Health and Exercise sit in the same single-column stack as every other hub row.
    expect(source).not.toContain('grid grid-cols-2 gap-2.5');
  });
});
