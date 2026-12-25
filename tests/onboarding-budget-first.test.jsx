import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';

vi.setConfig({ testTimeout: 15_000 });

const read = (file) => readFileSync(file, 'utf8');

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const precedes = (first, second) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('the budget goal leads the context step with the budget field', () => {
  it('puts the weekly budget before the people stepper when "Spend less on my food shop" is picked', () => {
    render(<App />);
    const goal = screen.getByRole('button', { name: /Spend less on my food shop/ });
    fireEvent.click(goal);
    expect(goal.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByText('Continue'));
    const budgetField = screen.getByLabelText(/Weekly food budget/);
    const people = screen.getByText('People you cook for');
    expect(precedes(budgetField, people)).toBe(true);
    expect(screen.getByText(/Start with your weekly budget/)).toBeTruthy();
    expect(screen.getByText(/Forq shows what your list costs against this/)).toBeTruthy();
  });

  it('keeps the people-first order for the other starting goals', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Continue'));
    const budgetField = screen.getByLabelText(/Weekly food budget/);
    const people = screen.getByText('People you cook for');
    expect(precedes(people, budgetField)).toBe(true);
    expect(screen.queryByText(/Start with your weekly budget/)).toBeNull();
    expect(screen.queryByText(/Forq shows what your list costs against this/)).toBeNull();
    expect(screen.getByText(/Leave it at 0 if you'd rather not track spending/)).toBeTruthy();
  });

  it('carries the budget-first value through to the cost line on the finish step', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Spend less on my food shop/ }));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.change(screen.getByLabelText(/Weekly food budget/), { target: { value: '60' } });
    fireEvent.click(screen.getByText('Continue'));
    const picker = screen.getByRole('group', { name: 'Choose your first dinners' });
    fireEvent.click(within(picker).getAllByRole('button')[0]);
    expect(screen.getByText(/your weekly budget is £60/)).toBeTruthy();
  });

  it('finishes the budget goal on choosing dinners, not setting the budget again', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Spend less on my food shop/ }));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.change(screen.getByLabelText(/Weekly food budget/), { target: { value: '60' } });
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByRole('heading', { level: 2, name: 'Choose your first dinners' })).toBeTruthy();
    expect(screen.getByText(/what they cost against your weekly budget/)).toBeTruthy();
    expect(screen.queryByText('Set your weekly budget')).toBeNull();
  });

  it('keeps the onboarding screen inside the 500-line boundary', () => {
    const onboarding = read('src/components/Onboarding.jsx');
    expect(onboarding).toContain('<OnboardingDetailsStep');
    expect(onboarding.split(/\r?\n/).length).toBeLessThanOrEqual(500);
    const details = read('src/components/OnboardingDetailsStep.jsx');
    expect(details).toContain("entryGoal === 'budget'");
    expect(details).toContain('{budgetFirst && budgetCard}');
  });
});
