import { Layers, ShoppingCart, Stamp } from 'lucide-react';
import { gbp } from '../lib/utils.js';
import { byId } from '../data/recipes.js';

/**
 * The week, printed as a till receipt.
 *
 * Restyle pass (30 Dec 2026, docs/ui-design-pass-2026-12-29.md "restyle"):
 * the same data the week card always showed, but as one object — a receipt
 * with a line per night, dotted leaders, a saved-total rule and a torn
 * bottom edge. It also designs the state after the last item: when the
 * seventh dinner is planned the receipt stays in the window, gets stamped
 * "week full", and the only thing left is to send it to the list.
 */
const dayLabel = (date) => new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });

export default function WeekCostCard({
  summary, people, title = 'This week’s food', openNights = 0, onBuild, onAddToList, addedToList = false, aheadNextWeek = 0, onNextWeek,
  plan = null, myRecipes = null,
}) {
  const { cost, meals, perServing, nights, dinnersPlanned } = summary;
  const lookup = (id) => {
    if (!id) return null;
    const own = (myRecipes || []).find((recipe) => recipe?.id === id);
    return own || byId(id) || null;
  };
  const lines = nights.map((night) => {
    const dinnerId = night.planned ? plan?.[night.date]?.dinner : null;
    const recipe = lookup(dinnerId);
    return { ...night, name: night.planned ? (recipe?.name || 'Dinner planned') : null };
  });
  const full = nights.length > 0 && dinnersPlanned === nights.length;
  const empty = dinnersPlanned === 0;

  return (
    <section className="receipt" aria-label={title}>
      <header className="receipt-head">
        <p className="receipt-brand">Forq</p>
        <p className="text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>{title}</p>
      </header>

      <ul className="receipt-lines">
        {lines.map((night) => {
          const long = (night.name || '').length > 16;
          return (
            <li key={night.date} className={long ? 'receipt-line receipt-line-wrap' : 'ticket-row receipt-line'} style={night.planned ? {} : { color: 'var(--faint)' }}>
              <span className="flex w-full items-baseline gap-2">
                <span className="shrink-0">{dayLabel(night.date)}</span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="shrink-0" style={night.planned ? undefined : { color: 'var(--faint)' }}>{long ? 'dinner' : night.name || 'open'}</span>
              </span>
              {long && <span className="block text-right leading-snug" style={{ color: 'var(--ink)' }}>{night.name}</span>}
            </li>
          );
        })}
      </ul>

      <div className="receipt-rule" aria-hidden="true" />

      <div className="space-y-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
        <p className="ticket-row"><span>Dinners planned</span><span className="ticket-leader" aria-hidden="true" /><span className="ticket-value" style={{ color: 'var(--ink)' }}>{dinnersPlanned} of {nights.length}</span></p>
        <p className="ticket-row"><span>Open nights</span><span className="ticket-leader" aria-hidden="true" /><span className="ticket-value" style={{ color: 'var(--ink)' }}>{openNights}</span></p>
        {meals > 0 && (
          <p className="ticket-row"><span>Per serving · {people} people</span><span className="ticket-leader" aria-hidden="true" /><span className="ticket-value" style={{ color: 'var(--ink)' }}>{gbp(perServing, { always: true })}</span></p>
        )}
      </div>

      <div className="receipt-total">
        <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--screen-accent)' }}>
          {meals > 0 ? 'About, for the week' : 'Nothing planned yet'}
        </p>
        <p className="numeral text-[3.5rem]" data-testid="week-cost">
          {gbp(meals ? cost : 0, { always: true })}
        </p>
        <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          {meals > 0 ? meals + ' meal' + (meals === 1 ? '' : 's') + ' planned · about ' + gbp(perServing, { always: true }) + ' a serving for ' + people : 'No meals planned'}
        </p>
        {aheadNextWeek > 0 && (
          <button type="button" onClick={onNextWeek} className="text-[0.75rem] font-bold underline" style={{ color: 'var(--screen-accent)' }}>
            + {aheadNextWeek} more next week
          </button>
        )}
      </div>

      {full ? (
        <p className="receipt-stamp" aria-label="Every night planned">
          <Stamp size={14} aria-hidden="true" /> Week full
        </p>
      ) : (
        <p className="receipt-note">
          {empty
            ? 'Tap any slot to plan a meal, swipe to fill the week, or let the generator do it.'
            : 'Rough prices from the recipes — a receipt replaces them with what you paid.'}
        </p>
      )}

      <div className="mt-4 grid gap-2">
        <button type="button" onClick={onAddToList} disabled={!meals} className="press pill-btn w-full disabled:opacity-50">
          <ShoppingCart size={15} /> {addedToList ? 'Open the list' : 'Add week to list'}
        </button>
        <button
          type="button"
          onClick={onBuild}
          disabled={openNights === 0}
          className="press pill-btn pill-btn-soft w-full !min-h-0 !py-2.5 text-[0.8125rem] disabled:opacity-50"
        >
          <Layers size={15} /> {openNights === 0 ? 'Week is full' : 'Swipe to fill ' + openNights}
        </button>
      </div>
    </section>
  );
}
