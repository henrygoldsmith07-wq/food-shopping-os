import { ChefHat, GripVertical, Snowflake } from 'lucide-react';
import { gbp } from '../lib/utils.js';
import { byId } from '../data/recipes.js';
import { MEAL_SLOTS, WEEK_DAYS } from '../data/plan.js';
import { planCost } from '../lib/kitchen-spending.js';
import { Card, FoodArt, Pill } from './ui.jsx';
import { useApp } from '../lib/store.jsx';
import { nightOff, toggleNightOff } from '../lib/nights-off.js';

/**
 * The calendar itself, as a week of meal slots or a month of days.
 *
 * A planned meal can be moved two ways, because a plan gets rearranged on a
 * phone as often as on a desktop: drag it (HTML5 drag-and-drop), or press its
 * grip to pick it up and tap where it goes. Both call the same `onMove`.
 */

const dayNumber = (date) => Number(date.slice(8, 10));

/** A slot that can be dropped onto — empty or filled. */
const dropProps = (target, onMove, setDragging, dragging) => ({
  onDragOver: (e) => { e.preventDefault(); },
  onDrop: (e) => {
    e.preventDefault();
    const from = dragging;
    setDragging(null);
    if (from) onMove(from, target);
  },
});

export function WeekGrid({
  dates, plan, today, leftoverPortions, onPick, moving, onGrab, onMove, dragging, setDragging,
  busyDates, onCook,
}) {
  const busy = busyDates instanceof Set ? busyDates : new Set(busyDates || []);
  const app = useApp();
  const canPlan = app.householdAccess?.recipes !== false;
  const toggleOff = (date) => app.set({ calendarBusy: toggleNightOff(app.calendarBusy, date) });
  return (
    <div className="space-y-2.5">
      {dates.map((date, i) => {
        const slots = plan[date] || {};
        const isToday = date === today;
        const isBusy = busy.has(date);
        const off = nightOff(app.calendarBusy, date);
        return (
          <Card
            key={date}
            className="!p-3"
            style={isBusy
              ? { borderColor: 'var(--warn, #a55a12)', background: 'color-mix(in srgb, var(--warn, #a55a12) 6%, var(--card))' }
              : isToday ? { borderColor: 'var(--accent)' } : undefined}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2">
              <p className="flex flex-wrap items-baseline gap-x-1.5 font-extrabold">
                <span className="numeral text-[1.25rem]" style={{ color: isToday ? 'var(--screen-accent)' : 'var(--ink)' }}>{dayNumber(date)}</span>
                <span className="text-[0.8125rem] font-bold">{WEEK_DAYS[i % 7]}</span>
                {isToday && <span className="ml-1 text-[0.75rem] font-bold" style={{ color: 'var(--screen-accent)' }}>Today</span>}
                {isBusy && (
                  <span className="ml-2 text-[0.75rem] font-bold" style={{ color: 'var(--warn, #a55a12)' }} title={off ? 'You marked this evening off' : 'Busy evening from calendar'}>
                    {off ? off.label : 'Busy evening'}
                  </span>
                )}
              </p>
              {/* A night off is for an empty dinner: eating out, away, takeaway night. */}
              {canPlan && date >= today && (off || (!isBusy && !slots.dinner)) && (
                <button type="button" onClick={() => toggleOff(date)} aria-label={off ? `Plan ${WEEK_DAYS[i % 7]} ${dayNumber(date)} again` : `Mark ${WEEK_DAYS[i % 7]} ${dayNumber(date)} as a night off`} className="press min-h-[44px] px-2 text-[0.75rem] font-extrabold" style={{ color: off ? 'var(--accent)' : 'var(--muted)' }}>
                  {off ? 'Plan this night' : 'Night off'}
                </button>
              )}
              {(() => {
                // A plan slot names a recipe id; what it cost is looked up
                // here, where the book already is — planCost stays free of the
                // reference data so hydration never pulls it in.
                const cost = planCost(slots, {
                  costPerServing: (id) => byId(id)?.costPerServing,
                });
                return cost > 0 ? (
                  <Pill tone="muted">{gbp(cost, { always: true })}/person</Pill>
                ) : null;
              })()}
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,3.25rem),1fr))] gap-2">
              {MEAL_SLOTS.map(({ key, label }) => {
                const recipe = slots[key] ? byId(slots[key]) : null;
                const target = { date, slot: key };
                const armed = moving && (moving.date !== date || moving.slot !== key);
                const fromFridge = recipe && (leftoverPortions.get(recipe.id) || 0) > 0;
                return recipe ? (
                  <div
                    key={key}
                    draggable
                    onDragStart={(e) => {
                      setDragging(target);
                      e.dataTransfer?.setData?.('text/plain', `${date}|${key}`);
                    }}
                    onDragEnd={() => setDragging(null)}
                    {...dropProps(target, onMove, setDragging, dragging)}
                    className="relative rounded-xl border p-2 text-left"
                    style={{
                      background: 'var(--card)',
                      borderColor: 'var(--line)',
                      boxShadow: 'var(--shadow-sm)',
                      outline: armed ? '1.5px dashed var(--accent)' : 'none',
                    }}
                  >
                    <button
                      onClick={() => (moving ? onMove(moving, target) : onPick(target))}
                      className="press block w-full text-left"
                    >
                      <FoodArt recipe={recipe} className="h-8 w-full rounded-lg" />
                      <p className="mt-1 text-[0.75rem] font-bold leading-tight line-clamp-2">{recipe.name}</p>
                      {fromFridge && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[0.75rem] font-bold" style={{ color: 'var(--good)' }}>
                          <Snowflake size={10} /> leftovers
                        </p>
                      )}
                      {/* Only an override shows here: the household usual needs no label on every cell. */}
                      {(Number(app.planServings?.[date]?.[key]) || 0) >= 1 && (
                        <p className="mt-1 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>
                          for {app.planServings[date][key]}
                        </p>
                      )}
                    </button>
                    <button
                      onClick={() => onGrab(target)}
                      aria-label={`Move ${recipe.name}`}
                      className="press absolute top-1 right-1 rounded-lg p-0.5"
                      style={{ color: 'var(--faint)' }}
                    >
                      <GripVertical size={13} />
                    </button>
                    <button
                      onClick={() => onCook?.(recipe)}
                      aria-label={`Cook ${recipe.name} now`}
                      className="press mt-1 inline-flex items-center gap-1 text-[0.75rem] font-extrabold"
                      style={{ color: 'var(--accent)' }}
                    >
                      <ChefHat size={11} /> Cook now
                    </button>
                  </div>
                ) : (
                  <button
                    key={key}
                    onClick={() => (moving ? onMove(moving, target) : onPick(target))}
                    {...dropProps(target, onMove, setDragging, dragging)}
                    className="press rounded-xl p-2 flex flex-col items-center justify-center gap-1 text-[0.75rem] font-semibold min-h-[60px]"
                    style={{
                      background: 'transparent',
                      color: 'var(--faint)',
                      border: '1.5px dashed var(--line)',
                      outline: moving ? '1.5px dashed var(--accent)' : 'none',
                    }}
                  >
                    + {label}
                  </button>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/**
 * A month at a glance. Each day shows what's planned as initials of its meals;
 * dropping a dragged meal on a day keeps its slot and changes the date.
 */
export function MonthGrid({ cells, plan, today, onOpenDay, moving, onMove, dragging, setDragging }) {
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-1.5">
        {WEEK_DAYS.map((d) => (
          <p key={d} className="text-center text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
            {d[0]}
          </p>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map(({ date, inMonth }) => {
          const slots = plan[date] || {};
          const meals = MEAL_SLOTS.map(({ key }) => (slots[key] ? byId(slots[key]) : null));
          const filled = meals.filter(Boolean).length;
          const target = { date, slot: moving?.slot || dragging?.slot || 'dinner' };
          return (
            <button
              key={date}
              onClick={() => (moving ? onMove(moving, target) : onOpenDay(date))}
              {...dropProps(target, onMove, setDragging, dragging)}
              className="press rounded-xl p-1 flex flex-col items-center gap-1 min-h-[52px] border"
              style={{
                background: inMonth ? 'var(--card)' : 'transparent',
                borderColor: date === today ? 'var(--accent)' : 'var(--line)',
                opacity: inMonth ? 1 : 0.4,
              }}
            >
              <span
                className="text-[0.75rem] font-extrabold leading-none pt-0.5"
                style={{ color: date === today ? 'var(--accent)' : 'var(--ink)' }}
              >
                {dayNumber(date)}
              </span>
              <span className="flex flex-wrap justify-center gap-0.5">
                {meals.map((r, i) => (r ? (
                  <FoodArt key={i} recipe={r} className="h-3 w-3 rounded-full" />
                ) : null))}
              </span>
              {filled === 3 && (
                <span className="h-1 w-1 rounded-full" style={{ background: 'var(--good)' }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
