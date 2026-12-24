import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file) => readFileSync(file, 'utf8');

describe('the empty budget card points at the Budget view', () => {
  it('names Shop → Budget, where the card opens and the budget inputs live', () => {
    const numbers = read('src/components/HomeNumbers.jsx');
    expect(numbers).toContain('No budget set — set one in Shop → Budget to track spending.');
    expect(numbers).not.toContain('add one in your profile');
    expect(numbers).toContain("goTab('shop')");
    const panel = read('src/components/BudgetPanel.jsx');
    expect(panel).toContain('Save budgets');
  });
});
