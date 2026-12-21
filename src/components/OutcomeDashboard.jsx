import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/store.jsx';
import { gbp } from '../lib/utils.js';
import { Card, Pill, Section } from './ui.jsx';

export default function OutcomeDashboard() {
  const app = useApp();
  const d = app.dashboard;
  // Keep the core report usable even if the optional scorecard can't load offline.
  const [evaluate, setEvaluate] = useState(null);
  useEffect(() => {
    if (!d?.ready) return undefined;
    let active = true;
    import('../lib/eval-metrics.js').then(({ evaluateHousehold }) => {
      if (active) setEvaluate(() => evaluateHousehold);
    }).catch(() => { /* Opening the report again retries the import. */ });
    return () => { active = false; };
  }, [d?.ready]);
  const householdEval = useMemo(() => {
    if (!evaluate || !app.dashboard?.ready) return null;
    try { return evaluate(app, { today: app.day }); }
    catch { return null; }
  }, [app, evaluate]);
  const funnel = householdEval?.recommendationFunnel || null;
  if (!d || !d.ready) {
    return (
      <Section title="Your outcomes" className="">
        <Card className="text-center py-8">
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Record a shop, plan a meal, or bin something and this fills in with real spend, savings, waste and adherence — no estimates invented.
          </p>
        </Card>
      </Section>
    );
  }
  return (
    <Section title="Real outcomes — last 30 days" className="">
      <div className="space-y-3">
        <Card>
          <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Spend</p>
          {/* Receipt-ticket rows (docs/DESIGN.md): planned vs actual vs
              saving worked out like a receipt, not three boxed stats. */}
          <div className="mt-1 space-y-1.5">
            {[
              ['Planned list', gbp(d.spend.planned, { always: true })],
              ['Actual receipts', gbp(d.spend.actual, { always: true })],
              ['Honest saving', gbp(d.savings.honest, { always: true })],
            ].map(([label, value]) => (
              <p key={label} className="ticket-row text-[0.9375rem] font-bold">
                <span>{label}</span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value font-extrabold">{value}</span>
              </p>
            ))}
          </div>
          <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{d.spend.assumption}</p>
          <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{d.savings.assumption}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Plan vs reality</p>
            <Pill tone={d.adherence.rate != null && d.adherence.rate >= 60 ? 'good' : 'muted'}>
              {d.adherence.rate == null ? 'no data' : `${d.adherence.rate}% cooked`}
            </Pill>
          </div>
          <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {d.adherence.planned} planned · {d.adherence.cooked} cooked · {d.adherence.skipped} skipped · {d.adherence.substituted} substituted · {d.adherence.takeaway} takeaway
          </p>
          {d.adherence.topReason && <p className="mt-1 text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>Top skip reason: {d.adherence.topReason}</p>}
          <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{d.adherence.suggestion}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Waste</p>
            <Pill tone={d.waste.rate != null && d.waste.rate <= 20 ? 'good' : d.waste.rate == null ? 'muted' : 'warn'}>
              {d.waste.rate == null ? 'no data' : `${d.waste.rate}% waste rate`}
            </Pill>
          </div>
          <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {d.waste.count} binned · {gbp(d.waste.value, { always: true })} wasted · {d.waste.frequentlyDiscarded.slice(0, 2).map((r) => r.name).join(', ') || 'no repeat waste'}
          </p>
          <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{d.waste.assumption}</p>
        </Card>

        <Card>
          <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Pantry accuracy & list completion</p>
          <div className="mt-1 space-y-1.5">
            <p className="ticket-row text-[0.9375rem] font-bold">
              <span>Pantry</span>
              <span className="ticket-leader" aria-hidden="true" />
              <span className="ticket-value font-extrabold">{d.pantryAccuracy.pctConfirmed == null ? '—' : `${d.pantryAccuracy.pctConfirmed}% confirmed`}</span>
            </p>
            <p className="ticket-row text-[0.9375rem] font-bold">
              <span>List</span>
              <span className="ticket-leader" aria-hidden="true" />
              <span className="ticket-value font-extrabold">{d.shoppingCompletion.pct == null ? '—' : `${d.shoppingCompletion.pct}% checked`}</span>
            </p>
          </div>
          <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{d.pantryAccuracy.assumption} · {d.shoppingCompletion.assumption}</p>
        </Card>

        {householdEval?.trend?.ready && (
          <Card>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Long-term learning</p>
            <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {householdEval.trend.conclusion}
            </p>
          </Card>
        )}
        {householdEval?.recommendationFunnel?.total > 0 && (
          <Card>
            <div className="flex items-center justify-between">
              <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Suggestions</p>
              <Pill tone={funnel.followThrough != null && funnel.followThrough >= 0.5 ? 'good' : 'muted'}>
                {funnel.followThrough == null ? 'no data' : `${Math.round(funnel.followThrough * 100)}% cooked`}
              </Pill>
            </div>
            <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {funnel.accepted} accepted · {funnel.rejected} passed over · {funnel.actedOn} became a meal · {funnel.open} still open
            </p>
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{funnel.assumption}</p>
          </Card>
        )}
        {householdEval?.learningStage && (
          <Card>
            <div className="flex items-center justify-between">
              <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Where the learning is</p>
              <Pill tone={householdEval.learningStage === 'established' ? 'good' : 'muted'}>
                {householdEval.learningStage === 'cold-start' ? 'just started'
                  : householdEval.learningStage === 'early' ? 'early days'
                    : 'established'}
              </Pill>
            </div>
            {householdEval.learningStages?.ready && (
              <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {householdEval.learningStages.conclusion}
              </p>
            )}
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {householdEval.learningStages?.assumption || 'Stages read from your history, never from install dates.'}
            </p>
          </Card>
        )}
        {d.trend.some((w) => w.spend > 0) && (
          <Card>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Spend trend (4 weeks)</p>
            <div className="mt-2 space-y-1.5">
              {d.trend.map((w) => (
                <p key={w.week} className="ticket-row text-[0.9375rem] font-bold">
                  <span>{w.week}</span>
                  <span className="ticket-leader" aria-hidden="true" />
                  <span className="ticket-value font-extrabold">{gbp(w.spend, { always: true })}<span className="ml-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>· {w.trips} shops</span></span>
                </p>
              ))}
            </div>
          </Card>
        )}
        <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
          All figures are receipt-backed or explicitly estimated — community observations are never shown as live shelf prices.
        </p>
      </div>
    </Section>
  );
}
