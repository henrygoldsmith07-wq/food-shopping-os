import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';
import OnboardingCostLine from '../src/components/OnboardingCostLine.jsx';
import { planCostFor } from '../src/lib/mealplan.js';

vi.setConfig({ testTimeout: 15_000 });

const read = (file) => readFileSync(file, 'utf8');

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('the first-session cost line', () => {
  it('prices the picked dinners at the household size with the app formula', () => {
    expect(planCostFor([{ costPerServing: 1.1 }, { costPerServing: 2.99 }], 2)).toBe(8.18);
    expect(planCostFor([{ costPerServing: 1.5 }], 1)).toBe(1.5);
  });

  it('shows the cost of the picked dinners against the weekly budget', () => {
    render(<OnboardingCostLine recipes={[{ costPerServing: 1.1 }, { costPerServing: 2.99 }]} household={2} budget={60} picked={2} />);
    expect(screen.getByText('About £8.18 for these dinners · your weekly budget is £60')).toBeTruthy();
  });

  it('shows the cost without a budget and stays silent when a dinner has no estimate', () => {
    const { rerender, container } = render(<OnboardingCostLine recipes={[{ costPerServing: 1.5 }]} household={1} budget={0} picked={1} />);
    expect(screen.getByText('About £1.50 for this dinner')).toBeTruthy();
    rerender(<OnboardingCostLine recipes={[{ costPerServing: 1.5 }, { costPerServing: 0 }]} household={1} budget={0} picked={2} />);
    expect(container.textContent).toBe('');
  });

  it('appears on the onboarding finish step once a dinner is picked', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada' } });
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.change(screen.getByLabelText(/Weekly food budget/), { target: { value: '60' } });
    fireEvent.click(screen.getByText('Continue'));
    const picker = screen.getByRole('group', { name: 'Choose your first dinners' });
    fireEvent.click(within(picker).getAllByRole('button')[0]);
    expect(screen.getByText(/About £\d+\.\d{2} for this dinner · your weekly budget is £60/)).toBeTruthy();
  });

  it('keeps the onboarding screen inside the 500-line boundary', () => {
    const onboarding = read('src/components/Onboarding.jsx');
    expect(onboarding).toContain('<OnboardingCostLine recipes={starterRecipes} household={household} budget={budget} picked={picked.length} />');
    expect(onboarding.split(/\r?\n/).length).toBeLessThanOrEqual(500);
  });
});
