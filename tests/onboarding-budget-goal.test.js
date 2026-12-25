import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENTRY_GOALS, GOAL_FINISH } from '../src/components/onboarding-config.js';
import { applyProductMode, resolveProductMode } from '../src/data/productModes.js';

const read = (file) => readFileSync(file, 'utf8');

describe('the money entry goal on the first screen', () => {
  it('offers "Spend less on my food shop" as a fourth starting route', () => {
    expect(ENTRY_GOALS.map((goal) => goal.id)).toEqual(['plan', 'shop', 'pantry', 'budget']);
    const budget = ENTRY_GOALS.find((goal) => goal.id === 'budget');
    expect(budget.title).toBe('Spend less on my food shop');
    expect(budget.text).toMatch(/budget/i);
    expect(GOAL_FINISH.budget).toBeTruthy();
    expect(GOAL_FINISH.budget.title).toMatch(/dinners/i);
    expect(GOAL_FINISH.budget.note).toMatch(/weekly budget/i);
  });

  it('explains the budget route without inventing savings', () => {
    const outcome = read('src/components/OnboardingOutcome.jsx');
    expect(outcome).toContain('budget: {');
    expect(outcome).not.toMatch(/save £|savings of|guaranteed/i);
  });

  it('starts the budget goal in the Shopping and Budgeting mode', () => {
    const applied = applyProductMode('shopping_budget', { entryGoal: 'budget' });
    expect(applied.productMode).toBe('shopping_budget');
    expect(applied.entryGoal).toBe('budget');
    expect(applied.widgets).toContain('numbers');
    expect(resolveProductMode('shopping_budget').primaryTabs.slice(0, 2)).toEqual(['home', 'shop']);
    const onboarding = read('src/components/Onboarding.jsx');
    expect(onboarding).toContain("entryGoal === 'budget' ? applyProductMode('shopping_budget', { entryGoal: 'budget' })");
  });

  it('gives the budget goal its own guidance order and first-run card', () => {
    expect(read('src/lib/guidance.js')).toContain("budget: ['shop', 'pantry', 'plan', 'cook', 'log', 'targets']");
    expect(read('src/components/HomeWelcomeCard.jsx')).toContain("firstRunGoal === 'budget'");
  });
});
