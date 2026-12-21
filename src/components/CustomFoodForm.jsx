import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { makeCustomFood } from '../lib/foodlog.js';
import { NUTRIENTS } from '../data/nutrients.js';
import { Chip, FormError } from './ui.jsx';
import { NumberField } from './FoodDetail.jsx';

/* ---------- Custom food ---------- */

const BLANK_FOOD = { name: '', brand: '', servingGrams: 100, unit: 'g', kcal: '', protein: '', carbs: '', fat: '', fibre: '' };

export default function CustomFoodForm({ initialBarcode, onCreated }) {
  const app = useApp();
  const [draft, setDraft] = useState(() => ({ ...BLANK_FOOD, barcode: initialBarcode }));
  const [errors, setErrors] = useState({});
  const [showAll, setShowAll] = useState(false);
  const formRef = useRef(null);
  const focusError = useRef(false);
  const nameRef = useRef(null);
  const id = useId();
  const field = (k) => (val) => {
    setDraft((d) => ({ ...d, [k]: val }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  useEffect(() => { nameRef.current?.focus(); }, []);
  useEffect(() => {
    if (!focusError.current) return;
    focusError.current = false;
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const errorFor = (key) => errors[key] && <FormError id={`${id}-${key}`}>{errors[key]}</FormError>;

  // Everything past the headline macros — filled in from the packet if you have it.
  const extraNutrients = NUTRIENTS.filter((n) => !['kcal', 'protein', 'carbs', 'fat'].includes(n.key));

  const submit = (event) => {
    event.preventDefault();
    const { fields, food } = makeCustomFood(draft, app.catalogue);
    if (!food) {
      focusError.current = true;
      setErrors(fields);
      return;
    }
    app.addCustomFood(food);
    onCreated(food);
  };

  return (
    <form ref={formRef} className="card p-4 space-y-3" onSubmit={submit} noValidate>
      <div>
        {initialBarcode === undefined && <p className="font-extrabold text-[0.9375rem]">Create a custom food</p>}
        <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Nutrition per serving, straight off the packet.
          {initialBarcode !== undefined && ' Save to My foods, then choose a portion to log.'}
        </p>
      </div>
      {initialBarcode !== undefined && (
        <label className="block">
          <span className="text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>Barcode number</span>
          <input
            value={draft.barcode}
            inputMode="numeric"
            onChange={(e) => field('barcode')(e.target.value)}
            aria-invalid={errors.barcode ? true : undefined}
            aria-describedby={errors.barcode ? `${id}-barcode` : undefined}
            className="mt-1 w-full rounded-xl border px-4 py-3 text-[0.9375rem] font-bold tabular-nums"
            style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
        </label>
      )}
      {errorFor('barcode')}
      <input
        ref={nameRef}
        data-initial-focus
        aria-invalid={errors.name ? true : undefined}
        aria-describedby={errors.name ? `${id}-name` : undefined}
        value={draft.name}
        onChange={(e) => field('name')(e.target.value)}
        placeholder="Name (e.g. Mum’s lasagne)"
        aria-label="Custom food name"
        className="w-full rounded-xl border px-4 py-3 text-[0.9375rem] font-semibold outline-none"
        style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
      />
      {errorFor('name')}
      <input
        value={draft.brand}
        onChange={(e) => field('brand')(e.target.value)}
        placeholder="Brand (optional)"
        aria-label="Brand (optional)"
        className="w-full rounded-xl border px-4 py-3 text-[0.9375rem] font-semibold outline-none"
        style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <NumberField label="Serving size" value={draft.servingGrams} onChange={field('servingGrams')} suffix={draft.unit} step={5}
            invalid={!!errors.servingGrams} errorId={`${id}-servingGrams`} />
          {errorFor('servingGrams')}
        </div>
        <div className="flex items-end gap-2 pb-1">
          {['g', 'ml'].map((u) => (
            <Chip type="button" key={u} active={draft.unit === u} onClick={() => field('unit')(u)}>{u}</Chip>
          ))}
        </div>
        <div>
          <NumberField label="Calories" value={draft.kcal} onChange={field('kcal')} suffix="kcal" step={10}
            invalid={!!errors.kcal} errorId={`${id}-kcal`} />
          {errorFor('kcal')}
        </div>
        <NumberField label="Protein" value={draft.protein} onChange={field('protein')} suffix="g" />
        <NumberField label="Carbs" value={draft.carbs} onChange={field('carbs')} suffix="g" />
        <NumberField label="Fat" value={draft.fat} onChange={field('fat')} suffix="g" />
      </div>

      <button
        type="button"
        onClick={() => setShowAll((v) => !v)}
        className="press inline-flex items-center gap-1.5 text-[0.8125rem] font-bold"
        style={{ color: 'var(--accent)' }}
      >
        {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {showAll ? 'Hide' : 'Add'} fibre, vitamins, minerals & more
      </button>
      {showAll && (
        <div className="grid grid-cols-2 gap-2.5">
          {extraNutrients.map((n) => (
            <NumberField
              key={n.key}
              label={n.label}
              value={draft[n.key] ?? ''}
              onChange={field(n.key)}
              suffix={n.unit}
              step={n.dp ? 0.1 : 1}
            />
          ))}
        </div>
      )}
      <button
        type="submit"
        className="press w-full rounded-xl py-3 text-[0.9375rem] font-extrabold"
        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
      >
        Save food
      </button>
    </form>
  );
}
