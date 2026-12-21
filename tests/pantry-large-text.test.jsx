import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppProvider } from '../src/lib/store.jsx';
import { STORAGE_KEY } from '../src/lib/state.js';
import { dayStamp } from '../src/lib/kitchen-dates.js';
import PantryView from '../src/components/PantryView.jsx';

/**
 * Large-text lock-in for the populated pantry (WCAG 1.4.4 resize text).
 * Proven in the browser at 412px with 200% root text: the shrink-0 action
 * columns used to crush text columns until words ran past them (13 clipped
 * nodes), the use-by bucket row collapsed its date line to 0px even at
 * 320px normal text, and the category chips carried an aria-label with no
 * role (axe aria-prohibited-attr). These scans pin the wrap-safe markup so
 * a later edit cannot quietly reintroduce the clip; the live layout itself
 * is proven by the Playwright pantry audit, not by jsdom.
 */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('populated pantry markup at 200% text', () => {
  it('lets the pantry row wrap its action columns below the text instead of crushing it', () => {
    const text = read('src/components/PantryRow.jsx');
    expect(text).toContain('flex flex-wrap items-center gap-3 p-3');
    expect(text).toContain('min-w-0 flex-1 basis-24');
    // The freshness and uncertainty lines must be allowed to break mid-word
    // rather than run past a narrow column (same rule as WeekStatus).
    const anywhere = text.split('\n').filter((line) => line.includes('[overflow-wrap:anywhere]'));
    expect(anywhere.length).toBeGreaterThanOrEqual(2);
  });

  it('lets the use-by bucket row wrap its buttons and keeps the date line breakable', () => {
    const text = read('src/components/PantryView.jsx');
    expect(text).toContain('min-w-0 flex-1 basis-12');
    expect(text).toContain('flex flex-wrap items-center gap-1.5');
    expect(text).not.toContain('flex shrink-0 items-center gap-1.5');
  });

  it('labels both pantry chip rows as groups so their aria-labels are valid', () => {
    const text = read('src/components/PantryView.jsx');
    expect(text).toContain('role="group" aria-label="Pantry locations"');
    expect(text).toContain('role="group" aria-label="Pantry categories"');
  });

  it('lets the waste-risk label wrap below the item name at large text', () => {
    const text = read('src/components/PantryIntelligenceCard.jsx');
    expect(text).toContain('flex min-w-0 flex-wrap items-center justify-between gap-2');
    expect(text).toContain('leading-snug [overflow-wrap:anywhere]');
  });

  it('lets the confidence-check button drop below its reason at large text', () => {
    const text = read('src/components/PantryChecks.jsx');
    expect(text).toContain('flex flex-wrap items-center gap-3');
    expect(text).toContain('min-w-0 flex-1 basis-24');
    expect(text).toContain('[overflow-wrap:anywhere]');
  });
});

describe('pantry chip rows in the accessibility tree', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify({
    onboarded: true,
    name: 'Sam',
    day: dayStamp(),
    pantry: [
      { id: 'p1', name: 'Milk', qty: '1000 ml', location: 'Fridge', cat: 'Dairy' },
      { id: 'p2', name: 'Rice', qty: '1 kg', location: 'Cupboard', cat: 'Dry goods' },
    ],
  })));
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('exposes the location and category chip rows as labelled groups', () => {
    render(
      <AppProvider>
        <PantryView />
      </AppProvider>,
    );
    expect(screen.getByRole('group', { name: 'Pantry locations' })).toBeDefined();
    expect(screen.getByRole('group', { name: 'Pantry categories' })).toBeDefined();
  });
});
