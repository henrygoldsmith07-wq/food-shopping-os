import { useApp } from '../lib/store.jsx';
import { Card, Pill, Section } from './ui.jsx';

/**
 * The pantry's explainable position: what to use first, what needs buying, and
 * the evidence counts behind both. Renders nothing on an empty pantry — the
 * empty state already owns that screen — and lives in its own file so
 * PantryView stays inside the line boundary.
 */
export default function PantryIntelligenceCard({ onPlanItem } = {}) {
  const app = useApp();
  if (!app.pantry?.length) return null;
  const intelligence = app.pantryIntelligence || {};
  const useFirst = intelligence.useFirst || [];
  const buyingNeeds = intelligence.needsBuying || [];
  const pantryRestockNeeds = buyingNeeds.filter((row) => row.source === 'pantry');
  const wastePrediction = app.wastePrediction || {};
  const predictedWaste = wastePrediction.items || [];
  // Near-expiry stock the plan already uses: seen but not predicted — it
  // reads as covered here rather than silently absent from the warn block.
  const coveredByPlan = wastePrediction.covered || [];

  return (
    <Section title="Pantry intelligence" className="!px-0" aria-label="Pantry intelligence">
      <Card className="!p-3 space-y-3">
        {/* Receipt-ticket rows (docs/DESIGN.md): evidence counts worked
            out like a receipt instead of three boxed KPI cards. */}
        <div className="space-y-1.5">
          {[
            [intelligence.stock?.total ?? app.pantry.length, 'tracked'],
            [useFirst.length, 'use first'],
            [buyingNeeds.length, 'need buying'],
          ].map(([value, label]) => (
            <p key={label} className="ticket-row text-[0.9375rem] font-bold">
              <span>{label}</span>
              <span className="ticket-leader" aria-hidden="true" />
              <span className="ticket-value font-extrabold">{value}</span>
            </p>
          ))}
        </div>
        {useFirst.length > 0 && (
          <div>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>Use first</p>
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {useFirst.slice(0, 4).map((row) => row.item.name).join(' · ')}{useFirst.length > 4 ? ' · …' : ''}
            </p>
          </div>
        )}
        {predictedWaste.length > 0 && (
          <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--line)' }}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>Likely to go unused</p>
              <Pill tone={wastePrediction.highRisk > 0 ? 'warn' : 'muted'}>{predictedWaste.length}</Pill>
            </div>
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{wastePrediction.summary}</p>
            <div className="space-y-1">
              {predictedWaste.slice(0, 3).map((row) => {
                const risk = row.likelihood === 'high' ? 'High risk' : 'Watch';
                const tone = row.likelihood === 'high' ? 'var(--warn)' : 'var(--muted)';
                // The row's advice is "plan a meal using this item" — with a
                // planner in reach it becomes the action: a tap hands the item
                // over so the generator can favour dishes that use it.
                const key = `${row.key}-${row.date || 'pack'}`;
                // A tap hands the item to the week planner, which favours
                // dishes that use it; when a planner is in reach a second
                // affordance skips the generator and opens tonight's picker
                // with the item already searched, for the user who just wants
                // dinner sorted.
                // The row's cause is part of the row: a half-covered item says
                // the plan leaves a remainder rather than looking overlooked.
                const reason = row.reasons?.[0];
                const inner = (
                  <>
                    {/* flex-wrap: at 200% text the shrink-0 risk label plus
                        the gap is wider than the row, which used to push it
                        past the button; it now drops to its own line. */}
                    <span className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-[0.75rem] font-bold">
                      <span className="min-w-0 truncate">{row.name} · {row.qty}</span>
                      <span className="shrink-0 flex items-center gap-1" style={{ color: tone }}>
                        {risk}{onPlanItem ? <span aria-hidden="true">→</span> : null}
                      </span>
                    </span>
                    {reason && (
                      <span className="block text-[0.75rem] font-semibold leading-snug [overflow-wrap:anywhere]" style={{ color: 'var(--muted)' }}>
                        {reason}
                      </span>
                    )}
                  </>
                );
                if (!onPlanItem) {
                  return (
                    <div key={key} className="flex min-w-0 flex-col gap-0.5">
                      {inner}
                    </div>
                  );
                }
                return (
                  <div key={key} className="press flex flex-wrap items-stretch overflow-hidden rounded-xl border" style={{ borderColor: 'var(--line)' }}>
                    <button
                      type="button"
                      onClick={() => onPlanItem(row.name)}
                      aria-label={`Plan a meal using ${row.name}`}
                      className="flex min-w-0 flex-1 basis-20 flex-col justify-center gap-0.5 px-2.5 py-2 text-left"
                    >
                      {inner}
                    </button>
                    <div className="w-px shrink-0 self-stretch" style={{ background: 'var(--line)' }} />
                    <button
                      type="button"
                      onClick={() => onPlanItem(row.name, 'tonight')}
                      aria-label={`Cook ${row.name} tonight`}
                      title={`Cook ${row.name} tonight`}
                      className="press px-2.5 text-[0.75rem] font-extrabold"
                      style={{ color: 'var(--accent)' }}
                    >
                      Tonight
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--accent)' }}>{predictedWaste[0].action}</p>
          </div>
        )}
        {coveredByPlan.length > 0 && (
          <div className="border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--good)' }}>Covered by the plan</p>
            {onPlanItem ? (
              // With a planner in reach each covered row is an action, not a
              // fact: tapping hands the item to tonight's picker so the slot
              // that saves it can be kept or swapped — the covered read and
              // the swap surface are the same row.
              <div className="mt-1 space-y-1">
                {coveredByPlan.slice(0, 3).map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onPlanItem(row.name, 'tonight')}
                    aria-label={`Swap or confirm the meal using ${row.name}`}
                    className="press flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left"
                    style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
                  >
                    <span className="min-w-0 text-[0.75rem] font-semibold [overflow-wrap:anywhere]" style={{ color: 'var(--muted)' }}>
                      {row.name} · {row.qty} — used by {row.mealCount} planned meal{row.mealCount === 1 ? '' : 's'} before its date
                    </span>
                    <span className="shrink-0 text-[0.75rem] font-extrabold" style={{ color: 'var(--accent)' }}>
                      Tonight
                    </span>
                  </button>
                ))}
                {coveredByPlan.length > 3 ? (
                  <p className="px-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>…</p>
                ) : null}
              </div>
            ) : (
              <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {coveredByPlan.slice(0, 3).map((row) =>
                  `${row.name} · ${row.qty} — used by ${row.mealCount} planned meal${row.mealCount === 1 ? '' : 's'} before its date`
                ).join(' · ')}
                {coveredByPlan.length > 3 ? ' · …' : ''}
              </p>
            )}
          </div>
        )}
        {buyingNeeds.length > 0 && (
          <div className="border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>Needs buying</p>
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {buyingNeeds.slice(0, 4).map((row) => `${row.name}${row.qty ? ` · ${row.qty}` : ''}`).join(' · ')}{buyingNeeds.length > 4 ? ' · …' : ''}
            </p>
            {pantryRestockNeeds.length > 0 && (
              <button
                type="button"
                onClick={() => app.addToList(pantryRestockNeeds.map((row) => ({
                  name: row.name,
                  emoji: row.item?.emoji,
                  qty: row.qty,
                })))}
                className="press mt-2 rounded-xl border px-3 py-2 text-[0.75rem] font-extrabold"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                Add {pantryRestockNeeds.length} low item{pantryRestockNeeds.length === 1 ? '' : 's'} to the list
              </button>
            )}
          </div>
        )}
        {!useFirst.length && !buyingNeeds.length && (
          <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Nothing needs using or buying from the evidence recorded so far.
          </p>
        )}
      </Card>
    </Section>
  );
}
