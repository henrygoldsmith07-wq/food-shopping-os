import { describe, expect, it } from 'vitest';
import { fixedColumnGrids, lightOnlyColours, runChecks, unmountedComponents } from '../scripts/check-misses.mjs';

describe('the recurring miss classes', () => {
  it('finds no unmounted component, no light-only colour literal', () => {
    expect(unmountedComponents()).toEqual([]);
    expect(lightOnlyColours()).toEqual([]);
  });

  it('reports fixed-column grids for the 320px + 200% check', () => {
    for (const grid of fixedColumnGrids()) {
      expect(grid.detail.length).toBeGreaterThan(0);
    }
    expect(runChecks().errors).toEqual([]);
  });
});
