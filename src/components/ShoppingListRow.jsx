import { useEffect, useId, useState } from 'react';
import { Check, Star, Trash2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { AISLE_ORDER } from '../data/stores.js';
import { cx, priceInputError } from '../lib/utils.js';
import { haptic } from '../lib/haptics.js';
import { shoppingNameKey, unitPrice } from '../lib/shopping.js';
import { gbp } from '../lib/utils.js';
import { Glyph } from './icons.jsx';
import { Chip, FormError, GestureMenu } from './ui.jsx';
import CorrectionSheet from './CorrectionSheet.jsx';
import { listRowCorrections } from '../lib/corrections.js';
import { isOutOfStock, outOfStockPatch } from '../lib/out-of-stock.js';
import { rowEstimate } from '../lib/basket-estimate.js';

export default function ShoppingListRow({ item, insight = {}, onAisle, onStore, storeOptions = [], dragging, setDragging, observedPrice, priceEvidence = null, largeTouch = false, pastCap = false, guardOver = false, onMoveUp = null, onMoveDown = null }) {
  const app = useApp();
  const [moving, setMoving] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [qtyEditing, setQtyEditing] = useState(false);
  const [qtyDraft, setQtyDraft] = useState('');
  const [priceDraft, setPriceDraft] = useState(null);
  const [priceError, setPriceError] = useState('');
  const priceErrorId = useId();
  useEffect(() => {
    setPriceDraft(null);
    setPriceError('');
  }, [item.id, item.price]);
  const changePrice = (value) => {
    const error = priceInputError(value);
    if (error) {
      setPriceDraft(String(value ?? ''));
      setPriceError(error);
      return;
    }
    setPriceDraft(null);
    setPriceError('');
    app.updateListItem(item.id, { price: Number(value) || 0 });
  };
  const commitQty = () => {
    setQtyEditing(false);
    const next = String(qtyDraft || '').trim();
    if (next && next !== item.qty) app.updateListItem(item.id, { qty: next });
  };
  const comparablePrice = unitPrice(item);
  const substitutions = insight.substitutions?.candidates || [];
  const change = insight.priceChange;
  const favourite = app.favouriteShopping.some((saved) => shoppingNameKey(saved.name) === shoppingNameKey(item.name));
  // A row with no price of its own shows what it is estimated at, and from what.
  const borrowed = Number(item.price) > 0 ? null : rowEstimate(item, priceEvidence || {});
  const toggle = () => {
    app.toggleChecked(item.id);
    if (!item.checked) haptic();
  };
  return (
    <>
    <GestureMenu
      label={item.name}
      actions={[
        { label: item.checked ? 'Mark not bought' : 'Mark bought', onClick: toggle },
        ...(!item.checked ? [{ label: isOutOfStock(item) ? 'Found it after all' : 'Not on the shelf', onClick: () => app.updateListItem(item.id, outOfStockPatch(item)) }] : []),
        { label: 'Correct this…', onClick: () => setCorrecting(true) },
        { label: item.priority === 'high' ? 'Normal priority' : 'High priority', onClick: () => app.updateListItem(item.id, { priority: item.priority === 'high' ? 'normal' : 'high' }) },
        { label: favourite ? 'Remove favourite' : 'Save as favourite', onClick: () => app.toggleFavouriteShopping(item) },
        ...(substitutions.length ? [{ label: 'Find a substitution', onClick: () => setSwapping(true) }] : []),
        { label: 'Move to another aisle', onClick: () => setMoving(true) },
        ...(onMoveUp ? [{ label: 'Move up', onClick: onMoveUp }] : []),
        ...(onMoveDown ? [{ label: 'Move down', onClick: onMoveDown }] : []),
        { label: 'Remove', tone: 'danger', onClick: () => app.removeListItem(item.id) },
      ]}
      onSwipeLeft={() => app.removeListItem(item.id)}
      onSwipeRight={toggle}
      draggable
      onDragStart={() => setDragging(item.id)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => {
        if (dragging) app.moveListItem(dragging, item.id);
        setDragging(null);
      }}
    >
      <div className={largeTouch ? 'p-5' : 'p-3.5'} style={{ borderColor: 'var(--line)', background: item.checked ? 'color-mix(in srgb, var(--screen-accent) 5%, transparent)' : undefined }}>
      <div className="flex items-start gap-3">
        <button
          onClick={toggle}
          aria-label={`Tick ${item.name}`}
          aria-pressed={item.checked}
          className={cx('tap press flex items-center justify-center rounded-full border-2 shrink-0', largeTouch ? 'h-10 w-10' : 'h-7 w-7')}
          style={item.checked
            ? { background: 'var(--screen-accent)', borderColor: 'var(--screen-accent)', color: 'var(--on-accent)', boxShadow: '0 6px 14px -6px color-mix(in srgb, var(--screen-accent) 75%, transparent)' }
            : { borderColor: 'color-mix(in srgb, var(--ink) 22%, var(--line))', background: 'var(--card)', color: 'transparent' }}
        >
          {item.checked && <Check className="check-in" size={15} strokeWidth={3.2} />}
        </button>
        <button onClick={() => setMoving((v) => !v)} aria-label={`Move ${item.name} to another aisle`} className="press shrink-0">
          <Glyph e={item.emoji} name={item.name} size={20} style={{ color: 'var(--muted)' }} />
        </button>
        <div className="min-w-0 flex-1">
          {/* Wrapped, not truncated. This row puts the name in a flexible
              column beside a price field and two icon buttons, all of which
              refuse to shrink — which on a 390px phone leaves the name about
              110px, or twelve characters. "Wholemeal bread" became
              "Wholemeal ..." and "Semi-skimmed milk" became "Semi-skim...".
              The name is the one thing a shopping list exists to tell you, so
              it gets two lines rather than an ellipsis. */}
          <p className={cx('font-bold [overflow-wrap:anywhere]', largeTouch ? 'text-[1rem]' : 'text-[0.9375rem]', item.checked && 'line-through')} style={item.checked ? { color: 'var(--muted)' } : undefined}>
            {item.name}
            {item.qty && !qtyEditing && <span className="font-semibold text-[0.75rem]" style={{ color: 'var(--muted)' }}> · {item.qty}</span>}
          </p>
          {item.checked && item.checkedBy && app.members.length > 1 && (
            <p className="mt-0.5 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
              ✓ {item.checkedBy === app.activeMemberId
                ? 'You'
                : app.members.find((member) => member.id === item.checkedBy)?.name || 'Someone'} ticked this
            </p>
          )}
          {/* Quantity taps straight into an inline edit — the field the row
              already shows is the one people most often need to correct. */}
          {item.qty && !qtyEditing && (
            <button
              type="button"
              onClick={() => { setQtyDraft(item.qty); setQtyEditing(true); }}
              className="press mt-0.5 text-[0.75rem] font-bold underline underline-offset-2"
              style={{ color: 'var(--faint)' }}
            >edit</button>
          )}
          {qtyEditing && (
            <input
              autoFocus
              value={qtyDraft}
              onChange={(event) => setQtyDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') commitQty();
                if (event.key === 'Escape') setQtyEditing(false);
              }}
              onBlur={commitQty}
              aria-label={`Quantity for ${item.name}`}
              className="mt-1 w-24 rounded-lg border px-2 py-1 text-[0.75rem] font-bold outline-none"
              style={{ background: 'var(--card-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
            />
          )}
          {item.priority === 'high' && <p className="text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>Need it</p>}
          {/* The arithmetic behind the number — required, what the pantry
              already covers, and what is left to buy. Derived rows carry all
              three from shoppingForPlan; a manually added row carries none,
              so the line stays hidden rather than inventing an accounting it
              never had. "No confirmed stock" is deliberately not "none": an
              unknown pantry must not read as an empty one. */}
          {item.requiredQty && !qtyEditing && (
            <p className="mt-0.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Need {item.requiredQty}
              {' · '}
              {item.pantryQty ? `pantry ${item.pantryQty}` : 'pantry: no confirmed stock'}
              {' · '}
              {/* The row's own qty is the final figure — waste adaptations and
                  hand corrections change qty without rewriting shortfallQty,
                  so quoting shortfall here could contradict the number above.
                  Which meals need it lives in the details below, keeping this
                  line to the arithmetic alone. */}
              buy {item.qty || '—'}
            </p>
          )}
          {pastCap && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-[0.75rem] font-extrabold" style={{ color: 'var(--warn)' }}>
              Past the week's cap — ranked last so you see what fits first
            </p>
          )}
          {guardOver && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-[0.75rem] font-extrabold" style={{ color: 'var(--warn)' }}>
              Past the week's headroom — this row would take the budget over
            </p>
          )}
          {item.confidenceEvidence && (
            <p className="text-[0.75rem] font-bold" style={{ color: item.confidenceEvidence.tone === 'warn' ? 'var(--warn)' : 'var(--muted)' }}>
              {item.confidenceEvidence.label}{item.confidenceEvidence.sourceLabel ? ` · ${item.confidenceEvidence.sourceLabel}` : ''}
            </p>
          )}
          {item.wasteNote && (
            <p className="text-[0.75rem] font-semibold truncate" style={{ color: 'var(--warn)' }}>{item.wasteNote}</p>
          )}
          {item.note && <p className="text-[0.75rem] font-semibold truncate" style={{ color: 'var(--muted)' }}>{item.note}</p>}
          {item.fromRecipe && (
            <p className="text-[0.75rem] font-semibold truncate" style={{ color: 'var(--muted)' }}>for {item.fromRecipe}</p>
          )}
          {(item.shoppingExplanation?.reasons?.length > 0 || item.explanation) && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[0.75rem] font-bold" style={{ color: 'var(--accent)' }}>Why am I buying this?</summary>
              <div className="mt-1 space-y-0.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {item.explanation && <p>{item.explanation}</p>}
                {item.shoppingExplanation?.reasons?.map((reason) => <p key={reason}>· {reason}</p>)}
              </div>
            </details>
          )}
          {item.store && (
            <p className="text-[0.75rem] font-bold truncate" style={{ color: 'var(--accent)' }}>at {item.store}</p>
          )}
          {item.substitutedFrom && (
            <p className="text-[0.75rem] font-semibold truncate" style={{ color: 'var(--muted)' }}>
              swap for {item.substitutedFrom}{item.substitutionWhy ? ` · ${item.substitutionWhy}` : ''}
            </p>
          )}
          {item.purchaseWarning && (
            <p className="mt-1 text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>
              Bought {item.purchaseWarning.store || 'recently'} on {item.purchaseWarning.date} · check before buying again
            </p>
          )}
          {comparablePrice && (
            <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--accent)' }}>
              {gbp(comparablePrice.value, { always: true })} / {comparablePrice.unit}
            </p>
          )}
          {/* `insight.price?.level !== 'unknown'` looked like a guard and was
              not one: with no insight at all the optional chain yields
              undefined, undefined !== 'unknown' is true, and the block below
              then read .level off undefined and took the whole row down. An
              item only has insights once the derivation has seen it, so a
              freshly added item crashed its own list row. */}
          {insight.price && insight.price.level !== 'unknown' && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[0.75rem] font-bold" style={{ color: insight.price.level === 'high' ? 'var(--good-deep)' : insight.price.level === 'medium' ? 'var(--accent-deep)' : 'var(--warn-deep)' }}>
                {insight.price.label}
              </span>
              {change?.status === 'tracked' && change.pct !== null && (
                <span className="text-[0.75rem] font-bold" style={{ color: change.direction === 'up' ? 'var(--danger)' : change.direction === 'down' ? 'var(--good)' : 'var(--faint)' }}>
                  {change.direction === 'up' ? '↑' : change.direction === 'down' ? '↓' : '·'} {Math.abs(change.pct)}% since last receipt
                </span>
              )}
            </div>
          )}
          {observedPrice && !observedPrice.error && typeof observedPrice.price === 'number' && (
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              <span className="inline-flex items-center gap-1">
                {gbp(observedPrice.price, { always: true })} · {observedPrice.store || 'Shop not named'}
              </span>
              <span className="font-bold" style={{ color: observedPrice.staleness?.tone === 'good' ? 'var(--good-deep)' : observedPrice.staleness?.tone === 'warn' ? 'var(--warn-deep)' : observedPrice.staleness?.tone === 'danger' ? 'var(--danger-deep)' : 'var(--muted)' }}>
                {observedPrice.staleness?.label || 'community observed'}
              </span>
            </p>
          )}
          {borrowed?.price > 0 && borrowed.source !== 'observed' && (
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              about {gbp(borrowed.price, { always: true })} · {borrowed.label}
            </p>
          )}
          {observedPrice?.error && (
            <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{observedPrice.error}</p>
          )}
          {app.members.length > 0 && (
            <details className="mt-1">
              <summary className="inline-flex cursor-pointer list-none rounded-lg px-1 py-1 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>
                {item.assigneeId
                  ? `For ${app.members.find((member) => member.id === item.assigneeId)?.name || 'someone'}`
                  : 'Assign to someone'}
              </summary>
              <select
                value={item.assigneeId || ''}
                onChange={(event) => app.assignListItem(item.id, event.target.value)}
                aria-label={`Assign ${item.name}`}
                className="mt-1 rounded-lg border px-2 py-1 text-[0.75rem] font-bold"
                style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}
              >
                <option value="">Anyone</option>
                {app.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </details>
          )}
        </div>
        <input
          type="number"
          min="0"
          step="0.25"
          value={priceDraft ?? (item.price || '')}
          onChange={(e) => changePrice(e.target.value)}
          placeholder={borrowed?.price > 0 ? borrowed.price.toFixed(2) : '£'}
          aria-label={`Price of ${item.name}`}
          aria-invalid={Boolean(priceError)}
          aria-describedby={priceError ? priceErrorId : undefined}
          className={cx('shrink-0 rounded-xl border px-2 text-right outline-none', largeTouch ? 'w-24 py-3 text-[0.9375rem]' : 'w-20 py-1.5 text-[0.8125rem]', 'font-bold')}
          style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        />
        <button
          onClick={() => app.toggleFavouriteShopping(item)}
          aria-label={favourite ? `Remove favourite ${item.name}` : `Save ${item.name} as favourite`}
          aria-pressed={favourite}
          className="tap press p-1 shrink-0"
          style={{ color: favourite ? 'var(--accent)' : 'var(--faint)' }}
        >
          <Star size={15} fill={favourite ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => app.removeListItem(item.id)}
          aria-label={`Remove ${item.name}`}
          className="tap press p-1 shrink-0"
          style={{ color: 'var(--faint)' }}
        >
          <Trash2 size={15} />
        </button>
      </div>
      {priceError && <FormError id={priceErrorId} className="mx-1 mt-2">{priceError}</FormError>}
      {['count-weight', 'unit-mismatch'].includes(borrowed?.reason) && (
        <p className="mx-1 mt-2 text-[0.75rem] font-semibold leading-relaxed" style={{ color: 'var(--warn)' }}>
          {borrowed.detail}
        </p>
      )}
      {substitutions.length > 0 && (
        <button
          type="button"
          onClick={() => setSwapping((value) => !value)}
          aria-expanded={swapping}
          aria-label={`Find a substitution for ${item.name}`}
          className={cx('press mt-2 rounded-full border px-3 py-1.5 text-[0.75rem] font-extrabold', largeTouch && 'px-4 py-2 text-[0.8125rem]')}
          style={{ borderColor: 'var(--line)', color: 'var(--accent)' }}
        >
          {swapping ? 'Hide substitutions' : 'Swap this item'}
        </button>
      )}
      {swapping && substitutions.length > 0 && (
        <div className="mt-2 rounded-xl border p-2.5 space-y-2" style={{ borderColor: 'var(--line)', background: 'var(--card-2)' }}>
          <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
            Verified substitutions
          </p>
          {substitutions.map((option) => (
            <button
              type="button"
              key={option.name}
              onClick={() => { app.substituteListItem(item.id, option); setSwapping(false); }}
              className="press w-full rounded-xl border p-2.5 text-left"
              style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
            >
              <span className="block text-[0.8125rem] font-extrabold">{option.name}</span>
              <span className="mt-0.5 block text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{option.rationale}</span>
            </button>
          ))}
        </div>
      )}
      {moving && (
        <>
          <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
            {AISLE_ORDER.map((aisle) => (
              <Chip
                key={aisle}
                active={item.aisle === aisle}
                onClick={() => { onAisle(item.id, aisle); setMoving(false); }}
              >
                {aisle}
              </Chip>
            ))}
          </div>
          {onStore && storeOptions.length > 0 && (
            <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
              <Chip active={!item.store} onClick={() => { onStore(item.id, ''); setMoving(false); }}>Any shop</Chip>
              {storeOptions.map((store) => (
                <Chip key={store} active={item.store === store} onClick={() => { onStore(item.id, store); setMoving(false); }}>
                  {store}
                </Chip>
              ))}
            </div>
          )}
        </>
      )}
      </div>
    </GestureMenu>
    <CorrectionSheet
      open={correcting}
      onClose={() => setCorrecting(false)}
      title={`Correct “${item.name}”`}
      corrections={listRowCorrections(item)}
      context={{ item, itemId: item.id }}
    />
    </>
  );
}
