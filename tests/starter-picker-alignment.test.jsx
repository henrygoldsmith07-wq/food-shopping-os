import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import StarterPicker from '../src/components/StarterPicker.jsx';
import { starterOptions } from '../src/lib/starter-recipes.js';

const source = readFileSync('src/components/StarterPicker.jsx', 'utf8');

afterEach(cleanup);

describe('onboarding dinner cards line up their action row (taste rule 5)', () => {
  it('pushes the "Add this dinner" row to the bottom of every card so a row shares one baseline', () => {
    const starters = starterOptions({ diets: [] });
    render(<StarterPicker starters={starters} picked={[]} onToggle={() => {}} onMore={() => {}} />);
    const cards = screen.getAllByRole('button', { pressed: false })
      .filter((el) => el.tagName === 'BUTTON' && el.className.includes('rounded-3xl'));
    expect(cards.length).toBeGreaterThanOrEqual(2);
    for (const card of cards) {
      expect(card.className).toContain('flex');
      expect(card.className).toContain('flex-col');
      const content = card.lastElementChild;
      expect(content.className).toContain('flex-1');
      expect(content.className).toContain('flex-col');
      const footer = content.lastElementChild;
      expect(footer.className).toContain('mt-auto');
      expect(footer.textContent).toMatch(/Add this dinner|In your week/);
    }
  });

  it('formats the per-serving price with the shared gbp helper', () => {
    expect(source).toContain('gbp(recipe.costPerServing, { always: true })');
    expect(source).not.toContain('toFixed(2)');
  });
});
