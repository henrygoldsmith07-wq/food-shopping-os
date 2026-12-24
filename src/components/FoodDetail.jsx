import { useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Heart, Scale, Trash2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { cx } from '../lib/utils.js';
import { NUTRIENTS, formatAmount } from '../data/nutrients.js';
import { MEALS, entryNumbers, mealForTime, nutrientNumber, scale, servingOptions, timeStamp } from '../lib/nutrition.js';
import { healthierSwaps } from '../lib/advice.js';
import { Card, Chip, FormError, Pill, Stepper } from './ui.jsx';
import { Glyph } from './icons.jsx';

/* ---------- Shared bits reused by the other logging surfaces ---------- */

export const MealPicker = ({ value, onChange }) => (
  <div className="flex gap-2 overflow-x-auto no-scrollbar">
    {MEALS.map((m) => (
      <Chip key={m.key} active={value === m.key} onClick={() => onChange(m.key)}>{m.label}</Chip>
    ))}
  </div>
);

/** macros may contain null for unmeasured nutrients — never show those as 0. */
export const MacroSummary = ({ macros, size = 'lg' }) => {
  const kcal = nutrientNumber(macros?.kcal);
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className={cx('font-extrabold leading-none', size === 'lg' ? 'text-[2.25rem]' : 'text-[1.375rem]')}>
          {kcal === null || kcal === undefined ? '—' : kcal.toLocaleString()}
        </p>
        <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>kcal</p>
      </div>
      <div className="flex gap-4 text-right">
        {[['Protein', 'protein'], ['Carbs', 'carbs'], ['Fat', 'fat']].map(([label, key]) => (
          <div key={label}>
            <p className="text-[0.9375rem] font-extrabold leading-none">{formatAmount(key, nutrientNumber(macros?.[key]))}</p>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NumberField = ({ label, value, onChange, onBlur, prefix, suffix, step = 1, min = 0, invalid = false, errorId, inputRef, required }) => (
  <label className="block">
    <span className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>{label}</span>
    <div className="mt-1 flex items-center gap-1 rounded-xl border px-3 py-2.5" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
      {prefix && <span className="text-[0.75rem] font-bold shrink-0" style={{ color: 'var(--faint)' }}>{prefix}</span>}
      <input
        ref={inputRef}
        type="number"
        inputMode="decimal"
        min={min}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && errorId ? errorId : undefined}
        step={step}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onBlur={onBlur}
        className="w-full bg-transparent text-[0.9375rem] font-bold outline-none"
        style={{ color: 'var(--ink)' }}
      />
      {suffix && <span className="text-[0.75rem] font-bold shrink-0" style={{ color: 'var(--faint)' }}>{suffix}</span>}
    </div>
  </label>
);

const QUICK_FIELDS = [
  ['kcal', 'Calories'], ['protein', 'Protein'], ['carbs', 'Carbs'], ['fat', 'Fat'],
];

/** Quick add and Adjust portion share one draft. Blank grams are unknown, not zero. */
export function useQuickEntry(initial) {
  const [draft, setDraft] = useState(() => Object.fromEntries(
    QUICK_FIELDS.map(([key]) => [key, nutrientNumber(initial?.[key]) ?? '']),
  ));
  const [error, setError] = useState(null);
  const errorId = useId();
  const inputs = useRef({});
  const nutrients = Object.fromEntries(QUICK_FIELDS.map(([key]) => {
    const n = nutrientNumber(draft[key]);
    return [key, n !== null && (key === 'kcal' ? n > 0 : n >= 0) ? n : null];
  }));

  const validate = () => {
    for (const [key, label] of QUICK_FIELDS) {
      const input = inputs.current[key];
      // An unfinished number can have an empty DOM value even in an optional field.
      if (input.validity.badInput || (nutrients[key] === null && (key === 'kcal' || draft[key] !== ''))) {
        setError({ key, message: key === 'kcal'
          ? 'Enter more than 0 calories.'
          : `Enter 0 g or more for ${label.toLowerCase()}, or leave it blank.` });
        input.focus();
        return false;
      }
    }
    return true;
  };

  const setPreset = ({ kcal, protein, carbs, fat }) => {
    setDraft({ kcal, protein, carbs, fat });
    setError(null);
  };
  const fields = (
    <div className="grid grid-cols-2 gap-2.5">
      {QUICK_FIELDS.map(([key, label]) => (
        <NumberField
          key={key} label={label} value={draft[key]}
          suffix={key === 'kcal' ? 'kcal' : 'g'} step="any" required={key === 'kcal'}
          inputRef={(node) => { inputs.current[key] = node; }}
          invalid={error?.key === key} errorId={errorId}
          onChange={(value) => {
            setDraft((prev) => ({ ...prev, [key]: value }));
            if (error?.key === key) setError(null);
          }}
        />
      ))}
      {error && <FormError className="col-span-2" id={errorId}>{error.message}</FormError>}
    </div>
  );
  return { fields, nutrients, validate, setPreset };
}

function HealthierSwaps({ food }) {
  const app = useApp();
  const swaps = useMemo(
    () => healthierSwaps(food, { catalogue: app.catalogue, diets: app.planDiets }),
    [food, app.catalogue, app.planDiets],
  );
  if (!swaps.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
        Similar, but better on paper
      </p>
      <Card className="!p-0 divide-y" style={{ borderColor: 'var(--line)' }}>
        {swaps.map(({ food: alt, why, kcalDiff }) => (
          <div key={alt.id} className="flex items-center gap-3 p-2.5">
            <Glyph e={alt.emoji} name={alt.name} size={18} style={{ color: 'var(--muted)' }} />
            <div className="min-w-0 flex-1">
              <p className="text-[0.9375rem] font-bold truncate">{alt.name}</p>
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {why}{kcalDiff ? ` · ${kcalDiff > 0 ? '+' : ''}${kcalDiff} kcal per 100 g` : ''}
              </p>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export default function FoodDetail({ food, entry, defaultMeal, onSave, onDelete }) {
  const app = useApp();
  // A fresh object identity every render would re-run the serving-options memo
  // below (and anything keyed on `source`) for no reason — stabilise it.
  const source = useMemo(
    () => food || (entry && { ...entry, id: entry.foodId, servings: [] }),
    [food, entry],
  );
  const isQuick = !source?.per100;

  const options = useMemo(
    () => (isQuick ? [] : servingOptions(source, entry?.grams)),
    [source, entry?.grams, isQuick],
  );

  const startGrams = entry?.grams ?? options[0]?.grams ?? 100;
  // A weighed serving is the base, never the previous multiplied total.
  const [portion, setPortion] = useState(startGrams);
  const [qty, setQty] = useState(1);
  const [servingIdx, setServingIdx] = useState(() => options.findIndex((o) => o.grams === startGrams));
  const weightRef = useRef(null);
  const errorId = useId();
  const [weightError, setWeightError] = useState(false);
  const grams = qty === 1 ? Number(portion) : Number((portion * qty).toPrecision(15));
  const validWeight = Number.isFinite(grams) && grams > 0;
  const [meal, setMeal] = useState(entry?.meal || defaultMeal || mealForTime());
  const [time, setTime] = useState(entry?.time || timeStamp());
  const quick = useQuickEntry(entry?.nutrients);
  const [showAll, setShowAll] = useState(false);

  const unit = source?.unit || 'g';
  const fav = app.favouriteFoods.includes(source?.id);

  const macros = isQuick
    ? entryNumbers({ nutrients: quick.nutrients, source: 'quick' })
    : validWeight ? scale(source.per100, grams, source.source) : {};

  const typeWeight = (value, index = options.findIndex((o) => o.grams === Number(value))) => {
    setPortion(value);
    setServingIdx(index);
    setQty(1);
    if (Number(value) > 0) setWeightError(false);
  };
  const checkWeight = () => {
    if (validWeight) return true;
    setWeightError(true);
    weightRef.current?.focus();
    return false;
  };

  const save = () => {
    if (isQuick) {
      if (quick.validate()) onSave({ meal, time, nutrients: quick.nutrients });
      return;
    }
    if (!checkWeight()) return;
    const servingLabel = servingIdx >= 0
      ? (qty === 1 ? options[servingIdx].label : `${qty} × ${options[servingIdx].label}`)
      : `${grams} ${unit}`;
    onSave({ grams, meal, time, servingLabel });
  };

  if (!source) return null;

  const displayKcal = nutrientNumber(macros.kcal);

  return (
    <div className="px-5 pb-8 space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ background: 'var(--card-2)', color: 'var(--muted)' }}>
          <Glyph e={source.emoji} size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-[1.125rem] leading-tight">{source.name}</p>
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {source.brand || 'Generic'}{!isQuick && source.per100?.kcal != null && ` · ${source.per100.kcal} kcal / 100 ${unit}`}
          </p>
        </div>
        {source.id && !isQuick && (
          <button
            onClick={() => app.toggleFavouriteFood(source.id)}
            aria-label="Favourite food"
            className="press flex h-9 w-9 items-center justify-center rounded-full border shrink-0"
            style={{ background: 'var(--card)', borderColor: 'var(--line)', color: fav ? 'var(--ink)' : 'var(--faint)' }}
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <Card>
        <MacroSummary macros={macros} />
        {!isQuick && (
          <>
            <p className="mt-3 pt-3 border-t text-[0.75rem] font-semibold" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
              {qty > 1 && `${qty} × ${portion} ${unit} = `}
              {validWeight ? grams : '—'} {unit} · fibre {formatAmount('fibre', macros.fibre)} · sugar {formatAmount('sugar', macros.sugar)}
              {' '}· sodium {formatAmount('sodium', macros.sodium)}
            </p>
            <button
              onClick={() => setShowAll((v) => !v)}
              className="press mt-2 inline-flex items-center gap-1.5 text-[0.75rem] font-bold"
              style={{ color: 'var(--accent)' }}
            >
              {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {showAll ? 'Hide' : 'All'} nutrients in this portion
            </button>
            {showAll && (
              /* Receipt-ticket rows (docs/DESIGN.md): the full nutrient list
                 reads like the label it is, one line per nutrient. The old
                 two-column grid truncated long labels at phone width. */
              <div className="mt-2 pt-2 border-t space-y-1" style={{ borderColor: 'var(--line)' }}>
                {NUTRIENTS.filter((n) => n.key !== 'kcal').map((n) => (
                  <p key={n.key} className="ticket-row text-[0.75rem]">
                    <span className="font-semibold" style={{ color: 'var(--muted)' }}>{n.label}</span>
                    <span className="ticket-leader" aria-hidden="true" />
                    <span className="ticket-value font-bold">{formatAmount(n.key, macros[n.key])}</span>
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </Card>

      {isQuick ? quick.fields : (
        <>
          <div>
            <p className="text-[0.75rem] font-bold mb-2" style={{ color: 'var(--faint)' }}>Serving size</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
              {options.map((o, i) => (
                <Chip key={o.label} active={i === servingIdx} onClick={() => typeWeight(o.grams, i)}>{o.label}</Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[0.75rem] font-bold mb-1.5" style={{ color: 'var(--faint)' }}>How many</p>
              <Stepper label={`portions of ${source.name}`} value={qty} onChange={(next) => checkWeight() && setQty(next)} min={1} max={10} />
            </div>
            <div className="w-[46%]">
              <NumberField
                label={<span>Weigh it</span>}
                inputRef={weightRef}
                value={qty === 1 ? portion : grams}
                onChange={typeWeight}
                suffix={unit}
                step="any"
                invalid={weightError}
                errorId={errorId}
              />
            </div>
          </div>
          {weightError && <FormError id={errorId}>Enter more than 0 {unit} or choose a serving size.</FormError>}
          <div className="flex items-center gap-2">
            <Scale size={13} style={{ color: 'var(--faint)' }} />
            <input
              type="range"
              min="5"
              max={Math.max(600, Math.round(startGrams * 3))}
              step="5"
              value={grams}
              onChange={(e) => typeWeight(e.target.value)}
              aria-label="Portion weight"
              aria-valuetext={validWeight ? `${grams} ${unit}` : 'No valid weight'}
              className="w-full accent-current"
              style={{ accentColor: 'var(--accent)' }}
            />
          </div>
        </>
      )}

      <HealthierSwaps food={food} />

      <div className="space-y-2.5">
        <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Meal</p>
        <MealPicker value={meal} onChange={setMeal} />
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-[0.8125rem] font-bold">Time eaten</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-label="Time eaten"
            className="rounded-xl border px-3 py-2 text-[0.9375rem] font-bold outline-none"
            style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
        </div>
      </div>

      <div className="flex gap-2.5 pt-1">
        {onDelete && (
          <button
            onClick={onDelete}
            className="press rounded-xl border px-4 py-3.5 font-extrabold"
            style={{ borderColor: 'var(--line)', color: 'var(--danger)' }}
            aria-label="Delete entry"
          >
            <Trash2 size={17} />
          </button>
        )}
        <button
          onClick={save}
          className="press flex-1 rounded-xl py-3.5 text-[0.9375rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Check size={16} strokeWidth={3} />
            {entry
              ? 'Save changes'
              : `Add ${displayKcal === null ? 'entry' : `${displayKcal} kcal`} to ${MEALS.find((m) => m.key === meal).label}`}
          </span>
        </button>
      </div>

      {!entry && (
        <p className="text-center">
          <Pill tone="faint">Logged foods appear in Recent for one-tap re-logging</Pill>
        </p>
      )}
    </div>
  );
}
