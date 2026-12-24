import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AppProvider } from '../src/lib/store.jsx';
import BudgetPanel from '../src/components/BudgetPanel.jsx';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('forq-state-v2', JSON.stringify({
    onboarded: true,
    version: 4,
    day: '2026-09-02',
    plan: {},
    pantry: [],
    shoppingList: [],
    shops: [],
    weeklyBudget: 60,
    monthlyBudget: 240,
  }));
});
afterEach(cleanup);

describe('the budget inputs show the currency', () => {
  it('puts a pound sign before the weekly and monthly budget values', () => {
    render(<AppProvider><BudgetPanel /></AppProvider>);
    const weekly = screen.getByLabelText('Weekly grocery budget');
    const monthly = screen.getByLabelText('Monthly grocery budget');
    expect(weekly.value).toBe('60');
    expect(monthly.value).toBe('240');
    const pounds = screen.getAllByText('£');
    expect(pounds).toHaveLength(2);
    expect(pounds[0].compareDocumentPosition(weekly) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(pounds[1].compareDocumentPosition(monthly) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
