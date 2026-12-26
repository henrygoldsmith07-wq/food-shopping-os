import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PRODUCT } from '../src/data/product.js';

const page = readFileSync('src/app/page.jsx', 'utf8');
const pricing = readFileSync('src/app/pricing/page.jsx', 'utf8');

describe('the landing search snippet states the offer (free, no account)', () => {
  it('puts free and no account in the title and description a searcher sees', () => {
    expect(PRODUCT.title).toMatch(/free/i);
    expect(PRODUCT.title).toMatch(/meal planner/i);
    expect(PRODUCT.metaDescription).toMatch(/free/i);
    expect(PRODUCT.metaDescription).toMatch(/no account/i);
    // The promise stays in the snippet, and the field keeps its 155-char cap.
    expect(PRODUCT.metaDescription).toContain('Tell Forq what you are eating');
    expect(PRODUCT.metaDescription).toContain('works out what to buy');
    expect(PRODUCT.metaDescription).toContain('waste less');
    expect(PRODUCT.metaDescription.length).toBeLessThanOrEqual(155);
  });

  it('tells search engines the app is free at £0, the same fact the plans page states', () => {
    expect(page).toContain('isAccessibleForFree: true');
    expect(page).toContain("offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }");
    expect(pricing).toContain('£0');
  });
});
