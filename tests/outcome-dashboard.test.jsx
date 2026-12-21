import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import OutcomeDashboard from '../src/components/OutcomeDashboard.jsx';
import { outcomeDashboard } from '../src/lib/outcome-dashboard.js';

const { useApp } = vi.hoisted(() => ({ useApp: vi.fn() }));
vi.mock('../src/lib/store.jsx', () => ({ useApp }));

afterEach(cleanup);

it('shows the basic report before loading learning details and clears both on a switch to an empty household', async () => {
  const day = '2026-08-03';
  const empty = { day, plan: {}, shops: [], waste: [], pantry: [], shoppingList: [], mealPlanEvents: [], cooked: [] };
  const active = { ...empty, shops: [{ date: day, total: 10, items: [{ name: 'Milk', price: 1 }] }] };
  const withDashboard = (state) => ({ ...state, dashboard: outcomeDashboard(state, { today: day }) });
  useApp.mockReturnValue(withDashboard(empty));
  const report = render(<OutcomeDashboard />);
  expect(screen.getByText(/Record a shop/)).toBeTruthy();
  expect(screen.queryByText('Where the learning is')).toBeNull();

  useApp.mockReturnValue(withDashboard(active));
  report.rerender(<OutcomeDashboard />);
  expect(screen.getByText('Spend')).toBeTruthy();
  expect(await screen.findByText('Where the learning is')).toBeTruthy();

  useApp.mockReturnValue(withDashboard(empty));
  report.rerender(<OutcomeDashboard />);
  expect(screen.queryByText('Spend')).toBeNull();
  expect(screen.queryByText('Where the learning is')).toBeNull();
});
