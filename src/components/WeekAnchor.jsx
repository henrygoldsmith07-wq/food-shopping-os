import { ArrowRight } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { gbp } from '../lib/utils.js';
import { weekDates } from '../lib/kitchen.js';
import { planStats } from '../lib/mealplan.js';
import { householdPortionsFor } from '../lib/portions.js';
import WeekJar from './WeekJar.jsx';

/**
 * Home's visual anchor: the Week Jar beside the one big number for the week.
 *
 * The jar holds one marble per dinner night (planned = filled, open = hollow),
 * so the week's state reads before any text does. Every figure comes from
 * planStats over this week's dates — the same maths the Plan tab quotes.
 */
export default function WeekAnchor({ app, goTab }) {
  const dates = weekDates(app.day);
  const plan = app.plan || {};
  const nights = dates.map((date) => ({ date, planned: Boolean(plan[date]?.dinner) }));
  const planned = nights.filter((night) => night.planned).length;
  const total = nights.length || 7;
  const open = total - planned;
  const people = householdPortionsFor(app).portions;
  const stats = planStats(plan, dates, { people, servings: app.planServings });
  const caption = planned === 0
    ? 'The jar is empty. Pick one dinner for tonight.'
    : open === 0
      ? `Every night covered · about ${gbp(stats.cost, { always: true })} for the week`
      : `about ${gbp(stats.cost, { always: true })} for the week · ${open} night${open === 1 ? '' : 's'} open`;

  return (
    <section className="px-5" aria-label="This week at a glance">
      <div className="card card-anchor flex flex-wrap items-center gap-4 p-4 sm:gap-5 sm:p-5">
        <WeekJar filled={planned} total={total} size={104} />
        <div className="min-w-0 flex-1">
          <p className="numeral text-[3.5rem]" style={{ color: 'var(--screen-accent)' }}>
            {planned}
            <span className="text-[1.75rem] font-extrabold" style={{ color: 'var(--ink-3)' }}>/{total}</span>
          </p>
          <p className="mt-1 text-[0.9375rem] font-extrabold leading-tight">dinners planned</p>
          <p className="mt-1 text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>{caption}</p>
          <button
            type="button"
            onClick={() => goTab?.('plan')}
            className="pill-btn mt-3 w-full sm:w-auto"
          >
            {open === 0 ? 'See the plan' : 'Plan the week'} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
