// @ts-check
/**
 * Calendar export for the meal plan — a week or month as portable ICS events
 * (Chrono / Apple / Google). Split out of mealplan.js so the plan's read model
 * and its calendar formatting stay independently reviewable.
 *
 * @typedef {import('../typed/core.js').PlanMap} PlanMap
 */

import { MEAL_SLOTS } from '../data/plan.js';
import { planEntries } from './mealplan.js';

const CALENDAR_EAT = {
  breakfast: { h: 8, m: 0 },
  lunch: { h: 12, m: 30 },
  dinner: { h: 18, m: 30 },
};

const pad2 = (n) => String(n).padStart(2, '0');
const compactDate = (stamp) => String(stamp).replace(/-/g, '');
const toIcsLocal = (stamp, h, m) => `${compactDate(stamp)}T${pad2(h)}${pad2(m)}00`;

/** Cook start = eat time minus prep minutes (minimum 15). Returns ICS wall-clock strings.
 *  Arithmetic stays in minutes: parsing with `new Date` would use the device's
 *  timezone while the ICS event is tagged Europe/London, moving every meal by
 *  the difference between the two zones. */
export const mealSlotTimes = (date, slot, prepMins = 30) => {
  const eat = CALENDAR_EAT[slot] || CALENDAR_EAT.dinner;
  const prep = Math.max(15, Math.min(180, +prepMins || 30));
  const startMins = Math.max(6 * 60, eat.h * 60 + eat.m - prep);
  return {
    start: toIcsLocal(date, Math.floor(startMins / 60), startMins % 60),
    end: toIcsLocal(date, eat.h, eat.m),
    prep,
  };
};

const icsEscape = (value) => String(value || '')
  .replace(/\\/g, '\\\\')
  .replace(/\n/g, '\\n')
  .replace(/,/g, '\\,')
  .replace(/;/g, '\\;');

/** Export a selected week or month as portable calendar events (Chrono / Apple / Google). */
export const mealPlanIcs = (
  plan = {},
  dates = [],
  { now = new Date(), calendarName = 'Forq meal plan', timezone = 'Europe/London' } = {},
) => {
  const entries = planEntries(plan, dates);
  const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Le Studio//Forq//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calendarName)}`,
    `X-WR-TIMEZONE:${timezone}`,
  ];
  entries.forEach(({ date, slot, recipe }) => {
    const { start, end, prep } = mealSlotTimes(date, slot, recipe.time);
    const label = MEAL_SLOTS.find((meal) => meal.key === slot)?.label || slot;
    lines.push(
      'BEGIN:VEVENT',
      `UID:forq-${date}-${slot}@forq.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${timezone}:${start}`,
      `DTEND;TZID=${timezone}:${end}`,
      `SUMMARY:${icsEscape(`Cook: ${recipe.name}`)}`,
      `DESCRIPTION:${icsEscape(`${label} · ${prep} min prep · ${recipe.kcal} kcal · ${recipe.protein}g protein\\nOpen in Forq plan for ${date}`)}`,
      'CATEGORIES:meal,forq,le-studio',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return { text: `${lines.join('\r\n')}\r\n`, events: entries.length };
};
