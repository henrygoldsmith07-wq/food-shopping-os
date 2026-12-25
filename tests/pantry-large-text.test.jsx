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

  it('keeps the sort select inside its grid column at 200% text', () => {
    // Measured on the production build of 6a7bc91 at 390px + 200% text: the
    // sort select's longest option ("Highest value") gave it a 351px
    // min-content width in a 2fr track, pushing the sheet's scroll area to
    // 457px. The status select already carried min-w-0; the sort select did not.
    const text = read('src/components/PantryView.jsx');
    const at = text.indexOf('aria-label="Sort pantry"');
    expect(at).toBeGreaterThan(-1);
    expect(text.slice(at, at + 220)).toContain('min-w-0');
  });

  it('never shrinks a ticket value below its figure at 200% text', () => {
    // At 390px + 200% text the 260px ticket row (label 165 + leader 48 +
    // gaps 32) left the value 15px for a 21px digit, clipping "7" and "0".
    // The label wraps (overflow-wrap: anywhere); the figure must not shrink,
    // and when the figure no longer fits beside the label the row wraps it
    // onto its own right-aligned line instead of crushing the label to 0px.
    const css = read('src/index.css');
    const start = css.indexOf('.ticket-value {');
    expect(start).toBeGreaterThan(-1);
    expect(css.slice(start, css.indexOf('}', start))).toContain('flex-shrink: 0');
    const row = css.indexOf('.ticket-row {');
    expect(row).toBeGreaterThan(-1);
    expect(css.slice(row, css.indexOf('}', row))).toContain('flex-wrap: wrap');
  });

  it('lets the pantry analytics column labels break at 200% text', () => {
    const text = read('src/components/PantryView.jsx');
    expect(text).toMatch(/\[overflow-wrap:anywhere\][^>]*>By location</);
    expect(text).toMatch(/\[overflow-wrap:anywhere\][^>]*>By category</);
  });

  it('lets the auto-remove toggle wrap its text at 200% text', () => {
    // At 320px + 200% text the toggle's text span (no min-w-0) pushed 15px
    // past the viewport; the longest word ("Auto-remove") is wider than the
    // 112px left beside the 48px check circle.
    const text = read('src/components/PantryView.jsx');
    expect(text).toContain('<span className="min-w-0">');
    expect(text).toContain('block font-bold text-[0.9375rem] [overflow-wrap:anywhere]">Auto-remove cooked ingredients');
  });

  it('lets the predicted-waste row wrap its Tonight action below the text at 200% text', () => {
    // At 320px + 200% text the 141px Tonight button left the reason span 6px
    // wide for 25px of text; the row wraps and the main button takes the line.
    const text = read('src/components/PantryIntelligenceCard.jsx');
    expect(text).toContain('press flex flex-wrap items-stretch overflow-hidden rounded-xl border');
    expect(text).toContain('flex min-w-0 flex-1 basis-20 flex-col justify-center');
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
