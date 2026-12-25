import { DIET_PATTERNS } from '../data/goals.js';
import { YOUTH_COPY } from '../lib/youth.js';
import { Card, Chip, Stepper } from './ui.jsx';
import { NumberField } from './FoodDetail.jsx';

/**
 * Step 1 of onboarding: the context that shapes the first list. Ordered by
 * what actually changes the first output — how many people scales the list
 * and what you eat filters the meals; age and budget are asked last, optional
 * and explained. Someone who came in through "Spend less on my food shop"
 * gets the budget field first, because that is what they asked for help with.
 */
export default function OnboardingDetailsStep({
  entryGoal, household, setHousehold, diets, toggleDiet, age, setAge, youth, budget, setBudget,
}) {
  const budgetFirst = entryGoal === 'budget';
  const budgetCard = (
    <Card>
      <NumberField
        label="Weekly food budget"
        value={budget}
        onChange={setBudget}
        prefix="£"
        step={5}
      />
      <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
        {budgetFirst
          ? "Forq shows what your list costs against this. Leave it at 0 if you'd rather not track spending."
          : "Leave it at 0 if you'd rather not track spending."}
      </p>
    </Card>
  );
  return (
    <>
      {budgetFirst && budgetCard}
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold text-[0.9375rem]">People you cook for</p>
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>Including you — scales the shopping list</p>
        </div>
        <Stepper value={household} onChange={setHousehold} min={1} max={10} />
      </Card>
      <Card>
        <p className="text-[0.75rem] font-bold mb-2" style={{ color: 'var(--faint)' }}>
          How you eat
        </p>
        <div className="flex flex-wrap gap-2">
          {DIET_PATTERNS.map((d) => (
            <Chip key={d.id} active={diets.includes(d.id)} onClick={() => toggleDiet(d.id)}>{d.label}</Chip>
          ))}
        </div>
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Pick any that apply, or none. They filter the meals offered next — nothing else is locked in.
        </p>
      </Card>
      <Card>
        <NumberField label="Your age" value={age} onChange={setAge} suffix="yrs" step={1} />
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Optional, and only used for nutrition targets. Leave it blank and Forq stays as it is.
        </p>
        {youth && (
          <div className="mt-3 rounded-xl border p-3" style={{ borderColor: 'var(--accent)', background: 'var(--accent-soft)' }}>
            <p className="text-[0.8125rem] font-extrabold">Forq is set up for under-18s</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              <li>{YOUTH_COPY.targets}</li>
              <li>{YOUTH_COPY.balance}</li>
              <li>Fasting, alcohol targets and weight predictions are not part of it.</li>
            </ul>
          </div>
        )}
      </Card>
      {!budgetFirst && budgetCard}
    </>
  );
}
