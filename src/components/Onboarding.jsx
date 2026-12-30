import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Package, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import { STEP_META, GOAL_FINISH } from './onboarding-config.js';
import OnboardingWelcomeStep from './OnboardingWelcomeStep.jsx';
import OnboardingDetailsStep from './OnboardingDetailsStep.jsx';
import { useApp } from '../lib/store.jsx';
import { DEFAULT_TARGETS } from '../data/nutrients.js';
import { BODY_GOALS, SEXES } from '../data/goals.js';
import { bmr, computeTargets, maintenanceFrom, targetsFor } from '../lib/goals.js';
import { assessTarget } from '../lib/target-safety.js';
import {
  isUnderEighteen, YOUTH_COPY, YOUTH_SIGNPOST, youthConsentRecord, youthGoal,
} from '../lib/youth.js';
import { byId } from '../data/recipes.js';
import { MAX_STARTER_PICKS, starterOptions, starterSuitable } from '../lib/starter-recipes.js';
import { haptic } from '../lib/haptics.js';
import { askPermission } from '../lib/notify.js';
import { recordProductEvent } from '../lib/product-analytics.js';
import { Card, Chip, Toggle } from './ui.jsx';
import StarterPicker from './StarterPicker.jsx';
import { NumberField } from './FoodDetail.jsx';
import { TargetPreview } from './TargetSafety.jsx';
import { QUICK_START_DEFAULTS, firstSessionPlan } from '../lib/onboarding-quick-start.js';
import { applyProductMode } from '../data/productModes.js';
import OnboardingShowcase from './OnboardingShowcase.jsx';
import OnboardingRecovery from './OnboardingRecovery.jsx';
import OnboardingCostLine from './OnboardingCostLine.jsx';

const num = (value) => Math.max(0, Number(value) || 0) || null;

export default function Onboarding() {
  const app = useApp();
  const seenSteps = useRef(new Set());
  const headingRef = useRef(null);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [entryGoal, setEntryGoal] = useState('plan');
  const [blocker, setBlocker] = useState(null);
  const [reminderAsk, setReminderAsk] = useState('');
  const [starterRecipeIds, setStarterRecipeIds] = useState([]);
  const [starterRound, setStarterRound] = useState(0);
  const [showPersonalisation, setShowPersonalisation] = useState(false);
  const [household, setHousehold] = useState(1);
  const [budget, setBudget] = useState('');
  const [diets, setDiets] = useState([]);
  const [goal, setGoal] = useState('maintain');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('unspecified');
  const [maintenance, setMaintenance] = useState('');
  const [trackCycle, setTrackCycle] = useState(false);
  const [youthConsent, setYouthConsent] = useState(false);

  const toggleDiet = (id) =>
    setDiets((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  /* What we can offer, worked out from what has been said so far: allergens and
     religious rules remove a dish, dietary patterns remove a dish, and only
     then does anything get ranked. Changing a pattern on the step before this
     one changes what is on this one. */
  const rules = useMemo(() => ({
    diets,
    members: app.members,
    prefs: { allergies: app.allergies, religious: app.religious },
  }), [diets, app.members, app.allergies, app.religious]);
  const starters = useMemo(
    () => starterOptions({ ...rules, round: starterRound }),
    [rules, starterRound],
  );

  /* Go back, choose "vegan", and a chicken dish picked a moment ago is no
     longer suitable — so it is no longer selected either. Choices made in an
     earlier round of suggestions do survive. */
  const picked = starterRecipeIds.filter((id) => starterSuitable(byId(id), rules));

  const body = useMemo(() => ({
    sex,
    age: num(age),
    heightCm: num(heightCm),
    weightKg: num(weightKg),
    activity: 'light',
  }), [sex, age, heightCm, weightKg]);
  const estimated = maintenanceFrom(body);
  /* The age is asked before anything is offered, so under-18 mode is on for the
     rest of setup rather than applied afterwards. */
  const youth = isUnderEighteen({ body });
  const offeredGoals = youth ? BODY_GOALS.filter((g) => g.kcalFactor >= 1) : BODY_GOALS;
  const chosenGoal = youth ? youthGoal(goal) : goal;

  /* Setup runs the same safety assessment the app does, so the preview cannot
     promise a target the app will then refuse to set. */
  const safety = assessTarget({
    goal: chosenGoal,
    body,
    maintenanceKcal: estimated || num(maintenance),
    bmrKcal: bmr(body),
    typedMaintenance: num(maintenance),
  });

  /** Whatever we know: the estimate, a typed figure, or the default. */
  const preview = computeTargets({
    goal: chosenGoal,
    diets,
    maintenanceKcal: estimated || num(maintenance),
    weightKg: body.weightKg,
    sex: body.sex,
    bmrKcal: bmr(body),
    fallbackKcal: DEFAULT_TARGETS.kcal,
    youth,
    safety,
  });

  const finish = () => {
    // The money goal starts in the Shopping and Budgeting mode: budget widget,
    // spend tracking and budget-first guidance, with the goal kept as budget.
    const modeStart = entryGoal === 'budget' ? applyProductMode('shopping_budget', { entryGoal: 'budget' }) : {};
    const state = {
      goal: chosenGoal,
      diets,
      body,
      maintenanceKcal: Math.max(0, Number(maintenance) || 0),
      targets: DEFAULT_TARGETS,
    };
    app.finishOnboarding({
      ...state,
      ...modeStart,
      name: name.trim() || 'you',
      household,
      trackCycle,
      ...(trackCycle ? { enabledTools: ['cycle'] } : {}),
      youthConsent: youth && youthConsent ? youthConsentRecord(app.day) : null,
      entryGoal,
      starterRecipeIds: entryGoal === 'pantry' ? [] : picked,
      ...firstSession,
      weeklyBudget: Math.max(0, Number(budget) || 0),
      targets: targetsFor(state),
    });
    recordProductEvent('onboarding_completed', {
      intent: entryGoal,
      count: entryGoal === 'pantry' ? 0 : picked.length,
    }, undefined, state);
    haptic();
  };

  useEffect(() => { if (step > 0) headingRef.current?.focus(); }, [step]);

  const currentStep = STEP_META[step];
  const goalFinish = GOAL_FINISH[entryGoal] || GOAL_FINISH.plan;
  const stepNote = step === 0
    ? 'Plan a few meals, use what is already in your kitchen, and get one clear list. You stay in control of every choice.'
    : step === 1
      ? entryGoal === 'budget'
        ? 'Start with your weekly budget — Forq shows what the list costs against it. Skip anything you do not want to share.'
        : 'These details shape portions and suggestions. Skip anything you do not want to share.'
      : goalFinish.note;
  const starterRecipes = (entryGoal === 'pantry' ? [] : picked).map(byId).filter(Boolean);
  const firstSession = firstSessionPlan({
    day: app.day,
    recipes: starterRecipes,
    pickedRecipeIds: entryGoal === 'pantry' ? [] : picked,
    household,
    budget,
  });

  useEffect(() => {
    if (seenSteps.current.has(step)) return;
    seenSteps.current.add(step);
    recordProductEvent(
      `onboarding_step_${step + 1}_viewed`,
      {},
      undefined,
      { ...app, body },
    );
  }, [step, app, body]);

  return (
    <main className="screen-paprika min-h-screen px-4 py-5 sm:px-6 sm:py-7 lg:px-10">
      <div className="mx-auto grid min-h-[calc(100vh-2.5rem)] w-full max-w-6xl grid-cols-1 gap-5 wrap-anywhere lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)] lg:gap-12">
        <OnboardingShowcase compact={step > 0} />
        <section className="flex min-w-0 flex-col justify-center py-1 lg:py-6">
          <div
            className="card-anchor w-full rounded-3xl border p-2.5 sm:p-7 lg:p-8"
            style={{ borderColor: 'var(--line)' }}
          >
            <div className="mb-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5" role="progressbar" aria-label={`Onboarding: step ${step + 1} of 3`} aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
                  {[0, 1, 2].map((index) => (
                    <span key={index} className="h-2 rounded-full transition-all" style={{ width: index === step ? 28 : 8, background: index <= step ? 'var(--screen-accent)' : 'var(--line)' }} />
                  ))}
                </div>
                <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--screen-accent)' }}>Step {step + 1} <span style={{ color: 'var(--faint)' }}>/ 3</span></p>
              </div>
            </div>

            <header className="mb-5">
              {/* h2: the page's one h1 is the product promise in the landing intro. */}
              <h2 ref={headingRef} tabIndex={-1} className="text-[clamp(1.5rem,8vw,1.75rem)] font-black leading-tight sm:text-[clamp(1.5rem,8vw,2.25rem)] lg:text-[clamp(1.5rem,4.5vw,2.25rem)]">{step === 2 ? goalFinish.title : currentStep.title}</h2>
              <p className="sr-only" role="status">{`Step ${step + 1} of 3`}</p>
              <p className="mt-1.5 max-w-xl text-[0.9375rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>{stepNote}</p>
            </header>

            <div className="space-y-4">
        {step === 0 && <OnboardingWelcomeStep name={name} setName={setName} entryGoal={entryGoal} setEntryGoal={setEntryGoal} setStep={setStep} blocker={blocker} setBlocker={setBlocker} />}
        {step === 1 && (
          <OnboardingDetailsStep
            entryGoal={entryGoal}
            household={household}
            setHousehold={setHousehold}
            diets={diets}
            toggleDiet={toggleDiet}
            age={age}
            setAge={setAge}
            youth={youth}
            budget={budget}
            setBudget={setBudget}
          />
        )}
        {step === 2 && entryGoal === 'pantry' && (
          <div className="rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                <Package size={18} />
              </span>
              <div>
                <p className="text-[0.9375rem] font-extrabold">Your kitchen, before the shopping list</p>
                <p className="mt-1 text-[0.8125rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Start with one item you already have. Add a name and quantity in your pantry; Forq only subtracts stock you confirm.
                </p>
              </div>
            </div>
            <div className="mt-4 border p-4" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
              <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--faint)' }}>Your next step</p>
              <p className="mt-1 text-[0.9375rem] font-extrabold">Add one cupboard or fridge item</p>
              <p className="mt-1 text-[0.75rem] font-medium" style={{ color: 'var(--muted)' }}>Then plan a meal to see what you can make before you shop.</p>
            </div>
          </div>
        )}

        {step === 2 && entryGoal !== 'pantry' && (
          <>
            <StarterPicker
              starters={starters}
              picked={picked}
              onToggle={(id) => setStarterRecipeIds((current) => (current.includes(id)
                ? current.filter((recipeId) => recipeId !== id)
                : picked.length < MAX_STARTER_PICKS ? [...current, id] : current))}
              onMore={() => setStarterRound((round) => round + 1)}
            />

            <div className="rounded-xl border p-2.5 sm:p-5" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                  <ShoppingCart size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] font-extrabold">{entryGoal === 'shop' ? 'Your first shopping list' : 'Ingredients for your week'}</p>
                  {picked.length ? (
                    <>
                      <p className="mt-0.5 text-[0.75rem] font-medium" style={{ color: 'var(--muted)' }}>
                        {picked.length} dinner{picked.length === 1 ? '' : 's'} · {firstSession.shoppingList.length} ingredients · {household} person{household === 1 ? '' : 's'}
                      </p>
                      <OnboardingCostLine recipes={starterRecipes} household={household} budget={budget} picked={picked.length} />
                      <div className="mt-3 space-y-1.5 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
                        {firstSession.shoppingList.slice(0, 4).map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-3 text-[0.75rem]">
                            <span className="truncate font-semibold">{item.name}</span>
                            <span className="shrink-0 font-bold" style={{ color: 'var(--muted)' }}>{item.qty}</span>
                          </div>
                        ))}
                        {firstSession.shoppingList.length > 4 && (
                          <p className="pt-0.5 text-[0.75rem] font-bold" style={{ color: 'var(--accent)' }}>
                            + {firstSession.shoppingList.length - 4} more ingredients
                          </p>
                        )}
                      </div>
                      <p className="mt-2 text-[0.75rem] font-medium leading-relaxed" style={{ color: 'var(--faint)' }}>
                        Quantities scale to your household. Pantry stock has not been checked yet.
                      </p>
                    </>
                  ) : (
                    <p className="mt-0.5 text-[0.75rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Choose a dinner to see its ingredients here, or leave your kitchen empty for now.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPersonalisation((value) => !value)}
              aria-expanded={showPersonalisation}
              className="press flex w-full items-center justify-between rounded-xl border px-2.5 py-3 text-left sm:px-4"
              style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
            >
              <span>
                <span className="block text-[0.8125rem] font-extrabold sm:text-[0.9375rem]">Personalise nutrition</span>
                <span className="block text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Optional goals, body metrics and cycle tracking</span>
              </span>
              <SlidersHorizontal size={17} className="hidden shrink-0 sm:block" style={{ color: 'var(--muted)' }} />
            </button>

            {showPersonalisation && (
              <>
            <div>
              <p className="text-[0.75rem] font-bold mb-2" style={{ color: 'var(--faint)' }}>
                What are you aiming for?
              </p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {offeredGoals.map((g) => (
                  <Chip key={g.id} active={chosenGoal === g.id} onClick={() => setGoal(g.id)}>{g.label}</Chip>
                ))}
              </div>
              <p className="mt-2 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {BODY_GOALS.find((g) => g.id === chosenGoal).blurb}
              </p>
              {youth && (
                <p className="mt-1.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {YOUTH_COPY.goals}
                </p>
              )}
            </div>

            <Card className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <NumberField label="Your weight" value={weightKg} onChange={setWeightKg} suffix="kg" step={0.5} />
                <NumberField label="Your height" value={heightCm} onChange={setHeightCm} suffix="cm" step={1} />
                <div>
                  <span className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Sex</span>
                  <div className="mt-1 flex gap-1.5 overflow-x-auto no-scrollbar">
                    {SEXES.map((s) => (
                      <Chip key={s.id} active={sex === s.id} onClick={() => setSex(s.id)}>{s.label}</Chip>
                    ))}
                  </div>
                </div>
              </div>
              {estimated ? (
                <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  That estimates your maintenance at <strong>{estimated.toLocaleString()} kcal</strong>
                  {' '}(Mifflin-St Jeor, lightly active). Change the activity level under Goals any time.
                </p>
              ) : (
                <NumberField label="Maintenance" value={maintenance} onChange={setMaintenance} suffix="kcal" step={50} />
              )}
            </Card>
            <p className="text-[0.75rem] font-semibold px-1 -mt-1" style={{ color: 'var(--muted)' }}>
              All optional. Weight, height, age and sex together let Forq estimate your maintenance
              instead of you knowing it — sex matters because the equation&rsquo;s constants differ by
              166 kcal, which is a meal. &ldquo;Rather not say&rdquo; takes the midpoint rather than
              picking one for you, and every field is editable later.
            </p>

            <Card>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-[0.9375rem]">Track your cycle</p>
                  <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                    Adds a page under Health for periods and symptoms
                  </p>
                </div>
                <Toggle label="Track your cycle" on={trackCycle} onChange={() => setTrackCycle(!trackCycle)} />
              </div>
              <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                Off by default, and nothing else changes either way. Turn it on or off whenever you
                like under Goals.
              </p>
            </Card>

            <TargetPreview safety={safety} preview={preview} />
            <p className="text-[0.75rem] font-semibold px-1" style={{ color: 'var(--muted)' }}>
              Vitamins and minerals start at UK reference intakes. Everything here is editable later.
              {' '}{safety.support[0]}
            </p>
              </>
            )}


          </>
        )}
            {/* Every entry goal needs consent in under-18 mode, including
                pantry-first, which does not show the recipe/nutrition block. */}
            {step === 2 && youth && (
              <Card className="space-y-2.5" style={{ borderColor: youthConsent ? 'var(--accent)' : 'var(--line)' }}>
                <p className="font-extrabold text-[0.9375rem]">Before you start</p>
                <p className="text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {YOUTH_COPY.consent}
                </p>
                <ul className="list-disc space-y-1 pl-4 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  <li>Your data stays in this browser unless you sign in.</li>
                  <li>Anonymous product insights stay off, and cannot be turned on in this mode.</li>
                  <li>{YOUTH_COPY.sharing}</li>
                </ul>
                <div className="flex items-center justify-between gap-3 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
                  <p className="text-[0.8125rem] font-bold">I have read this and want to continue</p>
                  <Toggle label="Accept the under-18 privacy terms" on={youthConsent} onChange={() => setYouthConsent(!youthConsent)} />
                </div>
                <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  {YOUTH_SIGNPOST}
                </p>
              </Card>
            )}
            {/* Permissions late (Bevel playbook): after the jar and the picks
                have shown the value, and never required to start. */}
            {step === 2 && (
              <div className="rounded-xl border p-3.5 sm:p-4" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="text-[0.8125rem] font-extrabold">Reminders on this phone</p>
                    <p className="mt-0.5 text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>
                      {reminderAsk || 'One nudge when something needs using up — only while Forq is open. You can turn this on later.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await askPermission();
                      setReminderAsk(result === 'granted'
                        ? 'Reminders are on.'
                        : result === 'denied'
                          ? 'Notifications are blocked — Forq will show reminders in the app instead.'
                          : 'No problem — reminders still appear in the app.');
                    }}
                    className="press pill-btn pill-btn-soft !min-h-0 !px-4 !py-2.5 text-[0.75rem]"
                  >
                    Turn on reminders
                  </button>
                </div>
              </div>
            )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="press pill-btn pill-btn-soft shrink-0 px-5"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={() => (step === 2 ? finish() : setStep(step + 1))}
          disabled={step === 2 && youth && !youthConsent}
          aria-describedby={step === 2 ? 'onboarding-next-action' : undefined}
          className="press pill-btn flex-1 text-[1rem] disabled:opacity-50"
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            {step === 2 ? (
              <>
                <Check size={17} strokeWidth={3} />
                <span>Start using Forq</span>
                <span aria-hidden="true" className="ml-1 rounded-full border px-2 py-1 text-[0.75rem]" style={{ borderColor: 'color-mix(in srgb, var(--on-accent) 36%, transparent)' }}>
                  {goalFinish.actionLabel}
                </span>
              </>
            ) : <>Continue <ArrowRight size={16} /></>}
          </span>
        </button>
      </div>

      {step === 2 && <p id="onboarding-next-action" className="sr-only">{goalFinish.description}</p>}

      {step === 2 && !youth && (
        <p className="mt-3 text-center text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
          Nutrition setup is optional. You can change these choices later.
        </p>
      )}

          </div>

      {step === 0 && <OnboardingRecovery />}

          <p className="mt-4 text-center text-[0.75rem] font-semibold lg:hidden" style={{ color: 'var(--faint)' }}>
            Free · No account needed · Sync is optional
          </p>
        </section>
      </div>
    </main>
  );
}
