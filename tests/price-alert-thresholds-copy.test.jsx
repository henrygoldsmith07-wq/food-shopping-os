import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AppProvider } from '../src/lib/store.jsx';
import BudgetPanel from '../src/components/BudgetPanel.jsx';

const seed = (priceAlertConfig) => {
  localStorage.clear();
  localStorage.setItem('forq-state-v2', JSON.stringify({
    onboarded: true,
    version: 4,
    day: '2026-09-02',
    plan: {},
    pantry: [],
    shoppingList: [],
    shops: [
      { id: 'h1', date: '2026-09-01', store: 'Tesco', total: 20, items: [{ name: 'Milk', price: 1.2 }] },
      { id: 'h2', date: '2026-09-02', store: 'Tesco', total: 22, items: [{ name: 'Bread', price: 1.5 }] },
    ],
    weeklyBudget: 60,
    monthlyBudget: 240,
    priceAlertConfig,
  }));
};

describe('price alert empty state quotes the configured thresholds', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('uses the tuned rise and bargain thresholds', () => {
    seed({ risePct: 10, bargainPct: 20, overrides: {} });
    render(<AppProvider><BudgetPanel /></AppProvider>);
    expect(screen.getByText(/No item is 10% above or 20% below its earlier median yet\./)).toBeTruthy();
  });

  it('reads naturally when both thresholds match', () => {
    seed({ risePct: 15, bargainPct: 15, overrides: {} });
    render(<AppProvider><BudgetPanel /></AppProvider>);
    expect(screen.getByText(/No item is 15% above or below its earlier median yet\./)).toBeTruthy();
  });
});
