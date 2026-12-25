import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = readFileSync('src/app/pricing/page.jsx', 'utf8');
const demo = readFileSync('src/app/demo/page.jsx', 'utf8');

describe('the plans page sells the real offer honestly', () => {
  it('states the free plan at £0 and lists the loop that works on this device', () => {
    expect(source).toContain('£0');
    for (const item of [
      'Plan meals for the week',
      'Pantry-aware shopping list',
      'Cook mode, leftovers and waste',
      'Receipts, budget and price memory',
      'Reminders and calendar export',
    ]) {
      expect(source).toContain(item);
    }
    expect(source).toContain('href="/"');
    expect(source).toContain('Start free');
  });

  it('marks the Household plan as planned, not on sale, and invents no price', () => {
    expect(source).toContain('Planned');
    expect(source).toContain('Not on sale yet');
    expect(source).toContain('nothing is on sale yet');
    // The only money figure on the page is the free plan's £0.
    const prices = [...source.matchAll(/£\s*\d[\d.,]*/g)].map((m) => m[0].replace(/\s+/g, ''));
    expect(prices).toEqual(['£0']);
  });

  it('gives the Household interest a real destination and links the demo and privacy pages', () => {
    expect(source).toContain('https://github.com/henrygoldsmith07-wq/food-shopping-os/issues/new');
    expect(source).toContain('href="/demo"');
    expect(source).toContain('docs/PRIVACY.md');
  });

  it('makes no claim the product cannot keep', () => {
    const banned = /complete UK catalogue|full supermarket range|live stock|live availability|all-in-one|food OS|trusted by|testimonial/i;
    expect(source).not.toMatch(banned);
  });

  it('puts both plan CTAs on one baseline (taste rule 5)', () => {
    // Equal-height cards, CTAs pushed to the bottom, footnotes reserved at two
    // lines and both buttons carrying a border so their heights match.
    expect(source.match(/flex flex-col rounded-xl border p-3 text-left sm:p-5/g) || []).toHaveLength(2);
    expect(source.match(/mt-auto pt-5/g) || []).toHaveLength(2);
    expect(source.match(/min-h-\[2\.25rem\]/g) || []).toHaveLength(2);
    expect(source.match(/rounded-xl border px-5 py-3 text-sm/g) || []).toHaveLength(2);
  });

  it('is reachable from the demo page', () => {
    expect(demo).toContain('href="/pricing"');
  });
});
