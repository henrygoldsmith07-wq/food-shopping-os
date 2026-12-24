import { Card, Meter } from './ui.jsx';
import { gbp } from '../lib/utils.js';

/**
 * The numbers that matter but do not need the first screenful: what the week's
 * budget is doing, and what the diary adds up to.
 *
 * Folded into a `details` on purpose. Home leads with what to do next; a
 * running total is something you go and look at, not something that should
 * greet you on opening the app.
 *
 * Receipt-ticket rows (docs/DESIGN.md): each total is worked out like a
 * receipt line — label, dotted leader, figure — with a thin meter under it
 * for proportion, instead of two side-by-side gauge rings (the fitness-app
 * dashboard default). Tapping a card still goes to its tab, as before.
 */
export default function HomeNumbers({ app, goTab, goLog }) {
  // Nothing recorded yet means there is nothing to total up.
  if (!(app.weeklyBudget > 0 || app.entries.length > 0)) return null;

  const left = app.weeklyBudget - app.spentThisWeek;
  const budgetPct = app.weeklyBudget > 0 ? Math.round((app.spentThisWeek / app.weeklyBudget) * 100) : 0;
  const kcalPct = app.kcalGoal > 0 ? Math.round((app.kcalToday / app.kcalGoal) * 100) : 0;

  return (
    <details className="mx-5">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border px-4 py-3 text-[0.8125rem] font-extrabold" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
        <span>Your numbers</span>
        <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Budget and diary</span>
      </summary>
      <div className="mt-3 space-y-3">
        <Card onClick={() => goTab('shop')}>
          <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Weekly budget</p>
          {app.weeklyBudget > 0 ? (
            <>
              <p className="ticket-row mt-1.5 text-[0.9375rem] font-bold">
                <span>Spent so far</span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value font-extrabold"><span>{gbp(app.spentThisWeek, { always: true })}</span> of <span>{gbp(app.weeklyBudget)}</span></span>
              </p>
              <div className="mt-2">
                <Meter value={app.spentThisWeek} max={app.weeklyBudget} color={left >= 0 ? 'var(--accent)' : 'var(--warn)'} label="Weekly budget spent" />
              </div>
              <p className="text-[0.75rem] font-bold mt-1.5" style={{ color: left >= 0 ? 'var(--good)' : 'var(--warn)' }}>
                {budgetPct}% · <span>{left >= 0 ? `${gbp(left, { always: true })} left` : `${gbp(-left, { always: true })} over`}</span>
              </p>
            </>
          ) : (
            <p className="mt-2 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              No budget set — set one in Shop → Budget to track spending.
            </p>
          )}
        </Card>

        <Card onClick={() => goLog()}>
          <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Calories today</p>
          <p className="ticket-row mt-1.5 text-[0.9375rem] font-bold">
            <span>Eaten today</span>
            <span className="ticket-leader" aria-hidden="true" />
            <span className="ticket-value font-extrabold">{app.kcalToday.toLocaleString()} of {app.kcalGoal.toLocaleString()} kcal</span>
          </p>
          <div className="mt-2">
            <Meter value={app.kcalToday} max={app.kcalGoal} color="var(--series-2)" label="Calories today against goal" />
          </div>
          <p className="text-[0.75rem] font-bold mt-1.5" style={{ color: 'var(--muted)' }}>
            {kcalPct}% · P {Math.round(app.proteinToday)}g · C {Math.round(app.carbsToday)}g · F {Math.round(app.fatToday)}g
          </p>
        </Card>
      </div>
    </details>
  );
}
