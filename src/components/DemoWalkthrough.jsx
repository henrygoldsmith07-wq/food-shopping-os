import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FlaskConical, X } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { DEMO_BANNER, DEMO_LABEL, DEMO_WALKTHROUGH } from '../data/exampleWeek.js';
import { byId } from '../data/recipes.js';
import { weekDates } from '../lib/kitchen.js';
import { shoppingForPlan } from '../lib/mealplan.js';
import { householdPortionsFor } from '../lib/portions.js';
import { Card } from './ui.jsx';

/**
 * Guided demo controls. Actions only mutate the isolated demo session.
 */
export default function DemoWalkthrough({ onNavigate }) {
  const app = useApp();
  const [step, setStep] = useState(0);
  const [note, setNote] = useState('');
  const [shopTotal, setShopTotal] = useState('');
  const rootRef = useRef(null);
  const current = DEMO_WALKTHROUGH[step] || DEMO_WALKTHROUGH[0];

  useEffect(() => {
    const root = rootRef.current;
    if (!app.isDemoMode || !root) return undefined;
    const updateClearance = () => {
      const height = Math.ceil(root.getBoundingClientRect().height + 16);
      document.documentElement.style.setProperty('--demo-overlay-clearance', `${height}px`);
    };
    updateClearance();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateClearance);
    observer?.observe(root);
    window.addEventListener('resize', updateClearance);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateClearance);
      document.documentElement.style.removeProperty('--demo-overlay-clearance');
    };
  }, [app.isDemoMode, step, note]);

  useEffect(() => {
    const card = rootRef.current?.querySelector('.demo-card-scroll');
    if (card) card.scrollTop = 0;
  }, [step]);

  if (!app.isDemoMode) return null;

  const runAction = (action) => {
    if (action === 'generateList') {
      const dates = weekDates(app.day);
      const items = shoppingForPlan(app.plan, dates, {
        pantry: app.pantry,
        people: householdPortionsFor(app).portions,
        today: app.day,
        learnedAliases: app.aliasMemory || {},
      });
      // addToList already dedupes by item name, so running this over the list
      // the /demo seed ships is a no-op rather than a set of duplicate rows.
      app.addToList(items);
      setNote(`${items.length} items — pantry already deducted. Tick them as you “buy”.`);
      return;
    }
    if (action === 'tickHalf') {
      const list = app.shoppingList || [];
      if (!list.length) {
        setNote('Generate the list first.');
        return;
      }
      list.slice(0, Math.ceil(list.length / 2)).forEach((item) => {
        if (!item.checked) app.toggleChecked(item.id);
      });
      setNote('Half the list ticked — as if you walked the first aisles.');
      return;
    }
    if (action === 'recordShop') {
      const total = Number(shopTotal);
      if (!Number.isFinite(total) || total <= 0) {
        setNote('Enter the demo receipt total first. Forq never guesses one.');
        return false;
      }
      let checked = (app.shoppingList || []).filter((i) => i.checked);
      if (!checked.length) {
        // Tick remaining so the demo can complete. The functional store writes
        // queue in order, so recordShop sees these checks. Use the local list
        // for the confirmation count instead of stale props before React flushes.
        const list = app.shoppingList || [];
        list.forEach((item) => {
          if (!item.checked) app.toggleChecked(item.id);
        });
        checked = list;
      }
      if (!checked.length) {
        setNote('Add items to the list first.');
        return false;
      }
      app.recordShop({
        store: 'Demo Market',
        total: Math.round(total * 100) / 100,
        toPantry: true,
        location: 'Cupboard',
      });
      setNote(`${checked.length} item${checked.length === 1 ? '' : 's'} recorded with your £${total.toFixed(2)} demo total. Your real kitchen is untouched.`);
      return true;
    }
    if (action === 'cookToday') {
      // Cook tonight's planned dinner through the same write the cook screen
      // uses: one action logs the meal, spends the pantry it used and marks
      // the planned slot cooked — so what Forq suggests next visibly changes.
      const dinnerId = app.plan?.[app.day]?.dinner;
      const recipe = dinnerId ? byId(dinnerId) : null;
      if (!recipe) {
        setNote('Nothing is planned for today — choose a dinner in the plan first.');
        return;
      }
      const before = app.pantry.length;
      app.completeRecipe(recipe, { leftovers: 1 });
      const spent = Math.max(0, before - app.pantry.length);
      setNote(`Cooked ${recipe.name}${spent ? ` — ${spent} pantry item${spent === 1 ? '' : 's'} spent` : ''}. See what Forq suggests next.`);
    }
  };

  const next = () => {
    const s = DEMO_WALKTHROUGH[step];
    if (s?.action && runAction(s.action) === false) return;
    if (s?.tab) onNavigate?.(s.tab);
    if (step >= DEMO_WALKTHROUGH.length - 1) {
      // Last step: finishing means leaving the sandbox entirely. Without this
      // the walkthrough card could never be dismissed from its own button.
      app.exitDemoMode();
      return;
    }
    setStep(step + 1);
  };

  return (
    <div
      ref={rootRef}
      className="demo-walkthrough fixed inset-x-0 bottom-0 z-[45] px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pointer-events-none"
      role="region"
      aria-label={DEMO_LABEL}
    >
      <Card
        className="demo-card-scroll pointer-events-auto mx-auto max-w-lg !p-4 shadow-lg"
        style={{ borderColor: 'var(--warn)', background: 'var(--card)' }}
      >
        <div className="flex items-start gap-2">
          <FlaskConical size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
          <div className="min-w-0 flex-1">
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--warn)' }}>
              {DEMO_LABEL} · step {step + 1} of {DEMO_WALKTHROUGH.length}
            </p>
            <p aria-live="polite" className="mt-0.5 text-[0.9375rem] font-extrabold">{current.title}</p>
            <p className="mt-1 text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
              {current.blurb}
            </p>
            {note && (
              <p role="status" aria-live="polite" className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--accent)' }}>
                {note}
              </p>
            )}
            {current.action === 'recordShop' && (
              <label className="mt-3 block">
                <span className="text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>Demo receipt total</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={shopTotal}
                  onChange={(event) => setShopTotal(event.target.value)}
                  aria-label="Demo receipt total"
                  placeholder="32.64"
                  className="mt-1 w-full rounded-xl border px-3 py-2.5 text-[0.9375rem] font-semibold outline-none"
                  style={{ background: 'var(--card-2)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                />
                <span className="mt-1 block text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
                  Enter the example total to record. Forq never guesses a receipt total.
                </span>
              </label>
            )}
          </div>
          <button
            type="button"
            aria-label="Exit example week"
            onClick={() => app.exitDemoMode()}
            className="press shrink-0 p-1"
            style={{ color: 'var(--muted)' }}
          >
            <X size={18} />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            if (app.adoptDemoWeek?.()) {
              onNavigate?.('plan');
            } else {
              setNote('Could not adopt the demo week — exit and try again.');
            }
          }}
          aria-label="Use this demo week as my starting plan"
          className="press mt-3 w-full rounded-xl py-2.5 text-[0.8125rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          <span className="inline-flex items-center justify-center gap-1.5">
            <Check size={14} strokeWidth={3} /> Use this week as my starting plan
          </span>
        </button>
        <p className="mt-1.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Copies the 7 dinners + pantry staples into your real kitchen, rebased to this week. Meals you already planned are kept. Demo receipts stay behind.
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => app.exitDemoMode()}
            className="press rounded-xl border px-3 py-2.5 text-[0.75rem] font-extrabold"
            style={{ borderColor: 'var(--line)' }}
          >
            Clear demo
          </button>
          <button
            type="button"
            onClick={next}
            // A stable accessible name: the demo tour's Next control has to be
            // addressable by role+name, because seeded demo content can contain
            // the literal word "Next" and an ambiguous-text selector breaks.
            aria-label="Next demo step"
            className="press flex-1 rounded-xl py-2.5 text-[0.8125rem] font-extrabold"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <span className="inline-flex items-center justify-center gap-1.5">
              {step >= DEMO_WALKTHROUGH.length - 1 ? (
                <><Check size={14} strokeWidth={3} /> Finish tour</>
              ) : (
                <>Next <ArrowRight size={14} /></>
              )}
            </span>
          </button>
        </div>
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
          {DEMO_BANNER}
        </p>
      </Card>
    </div>
  );
}

/** Profile entry point into the sandbox — hidden while a demo is already open. */
export function DemoHouseholdEntry() {
  const app = useApp();
  if (app.isDemoMode) return null;
  return (
    <button
      type="button"
      onClick={app.enterDemoMode}
      className="press w-full rounded-xl border px-4 py-3 text-left text-[0.9375rem] font-extrabold"
      style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
    >
      Explore the demo household
      <span className="mt-0.5 block text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
        A fully stocked example week — plan, list, receipts. Nothing is saved and your own data is untouched.
      </span>
    </button>
  );
}

/** Compact top strip when demo is active. */
export function DemoBanner() {
  const app = useApp();
  if (!app.isDemoMode) return null;
  return (
    <div
      className="px-4 py-2 text-center text-[0.75rem] font-extrabold"
      style={{ background: 'color-mix(in srgb, var(--warn) 18%, var(--card))', color: 'var(--ink)' }}
    >
      <span className="inline-flex items-center gap-1.5">
        <FlaskConical size={13} style={{ color: 'var(--warn)' }} />
        {DEMO_LABEL} — not saved · does not affect analytics
        <button
          type="button"
          onClick={() => app.exitDemoMode()}
          className="tap press ml-2 underline"
        >
          Exit
        </button>
      </span>
    </div>
  );
}
