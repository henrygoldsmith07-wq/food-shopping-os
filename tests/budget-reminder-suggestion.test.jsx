import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider } from '../src/lib/store.jsx';
import BudgetPanel from '../src/components/BudgetPanel.jsx';
import { budgetSuggestion, suggestedReminders } from '../src/lib/reminder-suggest.js';

const seed = (extra = {}) => localStorage.setItem('forq-state-v2', JSON.stringify({
  onboarded: true,
  version: 4,
  day: '2026-09-02',
  plan: {},
  pantry: [],
  shoppingList: [],
  shops: [],
  weeklyBudget: 60,
  monthlyBudget: 240,
  ...extra,
}));

beforeEach(() => {
  localStorage.clear();
  seed();
});
afterEach(cleanup);

describe('the budget view offers a budget check-in reminder (retention)', () => {
  it('suggests the budget check-in from the weekly budget you set, with the number attached', () => {
    const suggestion = budgetSuggestion({ weeklyBudget: 60 });
    expect(suggestion.kind).toBe('budget');
    expect(suggestion.times).toEqual(['20:00']);
    expect(suggestion.days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(suggestion.why).toContain('£60 weekly');
    expect(budgetSuggestion({ weeklyBudget: 0, monthlyBudget: 240 })).toBeNull();
    expect(suggestedReminders({ log: {}, targets: { water: 0 }, pantry: [], shoppingList: [], weeklyBudget: 60 }).map((s) => s.kind)).toEqual(['budget']);
  });

  it('offers the reminder on the Budget view until one exists, and adds it on tap', () => {
    render(<AppProvider><BudgetPanel /></AppProvider>);
    const add = screen.getByRole('button', { name: 'Add reminder' });
    expect(screen.getByText('Grocery budget check')).toBeDefined();
    expect(screen.getByText(/£60 weekly budget is set/)).toBeDefined();
    fireEvent.click(add);
    expect(screen.queryByRole('button', { name: 'Add reminder' })).toBeNull();
  });

  it('stays hidden once a budget reminder is already set', () => {
    seed({ reminders: [{ id: 'r1', kind: 'budget', label: 'Grocery budget check', times: ['20:00'], days: [0, 1, 2, 3, 4, 5, 6], on: true, snoozeUntil: 0 }] });
    render(<AppProvider><BudgetPanel /></AppProvider>);
    expect(screen.queryByRole('button', { name: 'Add reminder' })).toBeNull();
  });
});
