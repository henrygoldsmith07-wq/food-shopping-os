import { ShoppingCart } from 'lucide-react';
import { gbp } from '../lib/utils.js';
import { listTotals } from '../lib/basket-estimate.js';

/**
 * The list's running total, pinned to the top while you scroll a long list
 * (the NeatEat header): what is in the trolley, what is still to get, and how
 * many items are left. "about" appears whenever any row's price is borrowed
 * rather than yours, and unpriced rows are counted, not treated as free.
 *
 * 29 Dec 2026: the left figure is the oversized numeral for the list, the
 * card is a soft floating pill-card, and the trolley figure wears the screen
 * accent so what is done stands out from what is left.
 */
export default function ListTotalBar({ items, evidence }) {
  const totals = listTotals(items, evidence);
  const about = totals.estimated ? 'about ' : '';
  const noPrices = items.length > 0 && totals.unpriced === items.length;
  const partial = totals.unpriced > 0 && !noPrices;
  return (
    <div
      className="sticky top-0 z-10 -mx-1 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-3xl border px-4 py-3 backdrop-blur"
      style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--card) 92%, transparent)', boxShadow: 'var(--shadow-md), var(--edge-top)' }}
      data-testid="list-total-bar"
    >
      <div className="min-w-0">
        <p className="numeral text-[1.75rem]">
          {noPrices ? <span className="text-[1.125rem] font-extrabold">No prices yet</span> : `${about}${gbp(totals.total, { always: true })}`}
        </p>
        <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          {totals.left} item{totals.left === 1 ? '' : 's'} left
          {totals.unpriced > 0 ? ` · ${totals.unpriced} not priced yet` : ''}
        </p>
      </div>
      <div className="text-right">
        {noPrices ? (
          <>
            <p className="text-[0.8125rem] font-extrabold" style={{ color: 'var(--muted)' }}>No total yet</p>
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Add a price to any row</p>
          </>
        ) : (
          <>
            <p className="inline-flex items-center gap-1 text-[1rem] font-extrabold tabular-nums" style={{ color: totals.inTrolley > 0 ? 'var(--screen-accent)' : 'var(--muted)' }}>
              <ShoppingCart size={14} /> {gbp(totals.inTrolley, { always: true })}
            </p>
            <p className="text-[0.75rem] font-semibold tabular-nums" style={{ color: 'var(--muted)' }}>
              {about}{gbp(totals.toGo, { always: true })} to go
            </p>
          </>
        )}
      </div>
      {partial && (
        <p className="w-full text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          All amounts include rows with a price or estimate only.
        </p>
      )}
    </div>
  );
}

/** An aisle's heading: a tick once everything in it is in the trolley, and what the aisle costs. */
export function AisleHeading({ aisle, items, evidence }) {
  const allDone = items.every((i) => i.checked);
  const totals = listTotals(items, evidence);
  return (
    <p className="mb-2 text-[0.75rem] font-bold flex items-center gap-2" style={{ color: allDone ? 'var(--good)' : 'var(--faint)' }}>
      {aisle} {allDone && '✓'}
      {totals.total > 0 && (
        <span className="ml-auto normal-case tracking-normal tabular-nums" data-testid="aisle-subtotal">
          {totals.estimated ? 'about ' : ''}{gbp(totals.total, { always: true })}
        </span>
      )}
    </p>
  );
}
