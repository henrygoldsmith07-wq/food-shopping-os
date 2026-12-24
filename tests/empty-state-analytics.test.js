import { describe, expect, it } from 'vitest';
import {
  calendarAnalyticsReport, carbonAnalytics, measurementAnalytics, nutritionAnalytics,
  pantryDashboard, shoppingAnalytics, wasteAnalytics,
} from '../src/lib/analytics.js';
import {
  adherenceReport, dailyReport, deficiencyAlerts, monthlyReport, monthlyTrend,
  timingReport, weeklyReport, weightChart,
} from '../src/lib/reports.js';
import { householdWasteMetrics } from '../src/lib/waste-metrics.js';

// Every exported analytics/report helper defaults `state = {}`; an empty state
// (no `day` yet) must read as an empty report, never throw.
describe('analytics and report helpers read an empty state without throwing', () => {
  it('shoppingAnalytics returns an empty report', () => {
    const report = shoppingAnalytics({});
    expect(report.trips).toBe(0);
    expect(report.spent).toEqual({ month: 0, year: 0, total: 0 });
    expect(report.monthly).toHaveLength(12);
  });

  it('nutritionAnalytics returns 30 empty days', () => {
    const report = nutritionAnalytics({});
    expect(report.days).toBe(30);
    expect(report.loggedDays).toBe(0);
    expect(report.coverage).toBe(0);
  });

  it('pantryDashboard and carbonAnalytics return empty reports', () => {
    expect(pantryDashboard({}).total).toBe(0);
    expect(carbonAnalytics({}).shopping).toBeTruthy();
  });

  it('wasteAnalytics and householdWasteMetrics return empty reports', () => {
    const waste = wasteAnalytics({});
    expect(waste.month).toEqual({ count: 0, cost: 0, rate: null });
    expect(waste.metrics.current.items).toBe(0);
    const metrics = householdWasteMetrics({});
    expect(metrics.current.items).toBe(0);
    expect(metrics.estimatedWastePrevented).toBe(0);
  });

  it('measurementAnalytics returns an empty window', () => {
    const report = measurementAnalytics({});
    expect(report.window.days).toBeGreaterThan(0);
    expect(report.window.end).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('calendarAnalyticsReport returns an empty month and year', () => {
    expect(calendarAnalyticsReport({}, 'month').trips).toBe(0);
    expect(calendarAnalyticsReport({}, 'year').loggedDays).toBe(0);
  });

  it('reports helpers return empty reports', () => {
    expect(dailyReport({}).logged).toBe(false);
    expect(dailyReport({}).date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(weeklyReport({}).loggedDays).toBe(0);
    expect(monthlyReport({}).loggedDays).toBe(0);
    expect(monthlyTrend({})).toEqual([]);
    expect(weightChart({})).toEqual({ points: [], readings: 0 });
    expect(deficiencyAlerts({}).ready).toBe(false);
    expect(timingReport({})).toEqual({ loggedDays: 0, meals: [] });
    expect(adherenceReport({}).loggedDays).toBe(0);
  });
});
