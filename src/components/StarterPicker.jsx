/**
 * The first-run recipe choice.
 *
 * Everything it shows has already passed the hard restrictions and the
 * household's dietary patterns in `lib/starter-recipes.js` — this component
 * has no filtering of its own to do, which is the point: a screen that decides
 * for itself what is safe is a second answer to the same question.
 *
 * Each card says why the recipe is there, and what the filters removed is
 * stated as a count rather than as rows you can tap through.
 *
 * 29 Dec 2026: the step opens with the Week Jar filling up (one marble per
 * pick) and the big numeral; each card is dish-first with a pill to add it.
 */
import { Check, CheckCircle2, RefreshCw } from 'lucide-react';
import { MAX_STARTER_PICKS } from '../lib/starter-recipes.js';
import { FoodArt } from './ui.jsx';
import { formatCookTime, gbp } from '../lib/utils.js';
import WeekJar from './WeekJar.jsx';

export default function StarterPicker({ starters, picked, onToggle, onMore }) {
  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-extrabold tracking-tight">
        Choose your first dinners
      </legend>
      <div className="card card-anchor mt-2.5 flex items-center gap-3 !p-4">
        <WeekJar filled={picked.length} total={MAX_STARTER_PICKS} size={64} label={`${picked.length} of ${MAX_STARTER_PICKS} dinners picked`} />
        <div className="min-w-0 flex-1">
          <p className="numeral text-[2.25rem]" style={{ color: 'var(--screen-accent)' }}>
            {picked.length}<span className="text-[1.125rem] font-extrabold" style={{ color: 'var(--ink-3)' }}>/{MAX_STARTER_PICKS}</span>
          </p>
          <p className="text-[0.8125rem] font-extrabold leading-tight">dinners picked</p>
          <p className="mt-0.5 text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>
            Each pick fills a marble and lands in your week.
          </p>
        </div>
        <span className="sr-only">{picked.length} of {MAX_STARTER_PICKS} selected</span>
      </div>
      <p className="mt-2 text-[0.75rem] font-medium" style={{ color: 'var(--muted)' }}>
        Start small. Each pick becomes a planned dinner and helps build your first list.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        {starters.options.map(({ recipe, reasons }) => {
          const selected = picked.includes(recipe.id);
          return (
            <button
              key={recipe.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(recipe.id)}
              disabled={!selected && picked.length >= MAX_STARTER_PICKS}
              className="press relative flex flex-col overflow-hidden rounded-xl border text-left transition-colors disabled:opacity-55"
              style={{
                background: 'var(--card)',
                borderColor: selected ? 'var(--screen-accent)' : 'var(--line)',
                boxShadow: selected ? '0 0 0 1px var(--screen-accent), 0 14px 30px -16px color-mix(in srgb, var(--screen-accent) 65%, transparent)' : 'var(--shadow-sm)',
              }}
            >
              <span className="relative block">
                <FoodArt recipe={recipe} className="h-24 w-full" px={28} />
                <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border" style={{ background: selected ? 'var(--screen-accent)' : 'color-mix(in srgb, var(--card) 92%, transparent)', borderColor: selected ? 'var(--screen-accent)' : 'var(--line)', color: selected ? 'var(--on-accent)' : 'var(--muted)' }}>
                  {selected ? <Check size={15} strokeWidth={3} /> : <span className="h-2 w-2 rounded-full" style={{ background: 'var(--line)' }} />}
                </span>
              </span>
              <span className="flex flex-1 flex-col p-3">
                <span className="block min-h-[2.2rem] text-[0.9375rem] font-extrabold leading-tight hyphens-auto">{recipe.name}</span>
                <span className="mt-1 block text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {formatCookTime(recipe.time)} · {gbp(recipe.costPerServing, { always: true })}/<wbr />serving
                </span>
                {/* Why this one, in its own words — a suggestion nobody can see
                    the reason for is just a guess with a photo on it. */}
                <span className="mt-1.5 block space-y-0.5">
                  {reasons.slice(0, 2).map((reason) => (
                    <span key={reason} className="block text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>
                      {reason}
                    </span>
                  ))}
                </span>
                <span className="mt-auto pt-2.5">
                  <span
                    className="flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[0.75rem] font-extrabold"
                    style={selected
                      ? { background: 'var(--screen-accent)', color: 'var(--on-accent)' }
                      : { background: 'var(--surface-2)', color: 'var(--ink-2)' }}
                  >
                    {selected ? (
                      <><CheckCircle2 size={13} /><span aria-hidden="true">In your week</span><span className="sr-only">Selected</span></>
                    ) : (
                      <><span aria-hidden="true">Add this dinner</span><span className="sr-only">Choose</span></>
                    )}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Offered only when there is genuinely something else to show. */}
      {starters.more && (
        <button
          type="button"
          onClick={onMore}
          className="press pill-btn pill-btn-soft mt-3 w-full !min-h-0 !py-2.5 text-[0.8125rem]"
        >
          <RefreshCw size={14} /> Show me different choices
        </button>
      )}

      <p className="mt-3 text-[0.75rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
        {starters.patterns.length
          ? `Chosen to fit how you eat — ${starters.hidden.suitable} dinners in the book do, and the rest are not shown.`
          : 'Optional. Choose nothing to start with an empty app.'}
        {starters.hidden.unsafe > 0
          && ` ${starters.hidden.unsafe} recipes containing something you avoid are left out entirely.`}
      </p>
      {starters.short && (
        <p className="mt-1 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Your rules leave {starters.hidden.suitable} suitable dinner
          {starters.hidden.suitable === 1 ? '' : 's'}, so that is all we are offering — nothing is
          added back by relaxing them.
        </p>
      )}
    </fieldset>
  );
}
