import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Every displayed price goes through gbp() (lib/utils.js) so the pound sign,
 * the two decimals and a missing value ("—") are the same everywhere. The two
 * remaining toFixed(2) calls are an input value and its placeholder, not
 * displayed money.
 */
const files = [
  'ShoppingListRow', 'AnalyticsPanel', 'RecipeImport', 'RecommendationExplanation',
  'PriceCompare', 'OnboardingShowcase', 'LearnTab', 'DemoWalkthrough',
];

describe('displayed prices use the shared gbp() helper', () => {
  it('leaves no toFixed(2) price strings in the components', () => {
    const offenders = [];
    for (const name of files) {
      const text = readFileSync(`src/components/${name}.jsx`, 'utf8');
      for (const line of text.split('\n')) {
        if (!line.includes('toFixed(2)')) continue;
        if (name === 'ShoppingListRow' && line.includes('placeholder=')) continue;
        offenders.push(`${name}: ${line.trim()}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('formats the comparable price and the per-person cost with gbp()', () => {
    expect(readFileSync('src/components/ShoppingListRow.jsx', 'utf8')).toContain('{gbp(comparablePrice.value, { always: true })} / {comparablePrice.unit}');
    expect(readFileSync('src/components/RecommendationExplanation.jsx', 'utf8')).toContain('const costLine = `${gbp(cost, { always: true })}/person`;');
  });
});
