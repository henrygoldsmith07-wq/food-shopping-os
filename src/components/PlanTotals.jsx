import { gbp } from '../lib/utils.js';
import { Card } from './ui.jsx';

export default function PlanTotals({ stats }) {
  return (
    <Card className="mt-3 !p-3">
      {/* Receipt-ticket rows (docs/DESIGN.md): week totals worked out
          like a receipt, not three boxed KPI tiles. */}
      <div className="space-y-1.5">
        {[
          ['Meals', stats.meals],
          ['Cost', gbp(stats.cost, { always: true })],
          ['Kcal/day', stats.kcalPerDay || '—'],
        ].map(([label, value]) => (
          <p key={label} className="ticket-row text-[0.9375rem] font-bold">
            <span>{label}</span>
            <span className="ticket-leader" aria-hidden="true" />
            <span className="ticket-value font-extrabold">{value}</span>
          </p>
        ))}
      </div>
    </Card>
  );
}
