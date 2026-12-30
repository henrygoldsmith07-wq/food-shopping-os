import { useMemo } from 'react';
import { ChefHat, ChevronRight, Clock, Plus } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { MEAL_SLOTS } from '../data/plan.js';
import { RECIPES } from '../data/recipes.js';
import { weekDates } from '../lib/kitchen.js';
import { formatCookTime, gbp } from '../lib/utils.js';
import { RecipeGlyph } from './recipe-icons.jsx';
import EggTimer from './EggTimer.jsx';
import { Card } from './ui.jsx';

/**
 * Cook is a tab, not a hunt: the meals planned for today, each one able to
 * start its cooking mode in a tap. Nothing planned yet reads as an action —
 * plan something — rather than an empty screen.
 *
 * 29 Dec 2026 design pass: the first meal on the card is the screen's anchor —
 * the dish, its cook time as the oversized numeral, and one big pill to start.
 */

export { formatCookTime };
export default function CookTab({ openRecipe, goTab }) {
  const app = useApp();
  const byId = useMemo(() => {
    const map = new Map();
    for (const recipe of [...(app.myRecipes || []), ...RECIPES]) if (recipe?.id) map.set(recipe.id, recipe);
    return map;
  }, [app.myRecipes]);

  const todayPlan = app.plan?.[app.day] || {};
  const rows = MEAL_SLOTS
    .map(({ key, label }) => {
      const recipeId = todayPlan[key];
      const recipe = recipeId ? byId.get(recipeId) : null;
      return recipe ? { label, key, recipe } : null;
    })
    .filter(Boolean);
  const [lead, ...rest] = rows;
  // Coming up: the next dinners already on the plan, so the tab is never a
  // single card on an empty page (29 Dec 2026 detail pass).
  const comingUp = useMemo(() => {
    const plan = app.plan || {};
    const dates = weekDates(app.day);
    return dates.filter((date) => date > app.day && plan[date]?.dinner)
      .slice(0, 5)
      .map((date) => ({
        date,
        recipe: byId.get(plan[date].dinner),
        label: new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }),
      }))
      .filter((row) => row.recipe);
  }, [app.plan, app.day, byId]);

  return (
    <div className="px-5 pt-2 pb-6 space-y-4">
      {rows.length === 0 && (
        <Card className="card-anchor !p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--screen-accent)' }}>
            <ChefHat size={24} />
          </div>
          <p className="mt-3 text-[1.125rem] font-extrabold">Nothing planned to cook today</p>
          <p className="mx-auto mt-1 max-w-[30ch] text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Plan a meal and it will be waiting here, ready to start.
          </p>
          <button
            type="button"
            onClick={() => goTab('plan')}
            className="press pill-btn mx-auto mt-4"
          >
            <Plus size={16} /> Plan something
          </button>
        </Card>
      )}

      {lead && (
        <Card className="card-anchor !p-5" label={`${lead.label}: ${lead.recipe.name}`}>
          <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--screen-accent)' }}>{lead.label} · today</p>
          <div className="mt-3 flex items-start gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full" style={{ background: 'var(--surface-2)', color: 'var(--ink-2)' }}>
              <RecipeGlyph recipe={lead.recipe} size={38} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[1.375rem] font-extrabold leading-tight [overflow-wrap:anywhere]">{lead.recipe.name}</p>
              <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
                {lead.recipe.cuisine ? `${lead.recipe.cuisine} · ` : ''}{gbp(lead.recipe.costPerServing, { always: true })} a serving
                {lead.recipe.kcal ? ` · ${lead.recipe.kcal} kcal` : ''}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="flex items-baseline gap-1.5">
              <span className="numeral text-[3.5rem]" style={{ color: 'var(--screen-accent)' }}>{lead.recipe.time || 0}</span>
              <span className="text-[0.9375rem] font-extrabold" style={{ color: 'var(--muted)' }}>min</span>
            </p>
            <button
              type="button"
              aria-label={`Start cooking ${lead.recipe.name}`}
              onClick={() => openRecipe(lead.recipe, { startCooking: true })}
              className="press pill-btn"
            >
              Start cooking <ChevronRight size={15} />
            </button>
          </div>
        </Card>
      )}

      {comingUp.length > 0 && (
        <section className="pt-1" aria-label="Coming up">
          <h2 className="mb-2 text-[0.9375rem] font-extrabold">Coming up</h2>
          <Card className="!p-0 overflow-hidden divide-y">
            {comingUp.map(({ date, recipe, label }) => (
              <button
                key={date}
                type="button"
                onClick={() => openRecipe(recipe)}
                className="press flex w-full items-center gap-3 px-3.5 py-3 text-left"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: 'var(--card-2)', color: 'var(--ink-2)' }}>
                  <RecipeGlyph recipe={recipe} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.75rem] font-bold" style={{ color: 'var(--screen-accent)' }}>{label}</span>
                  <span className="block text-[0.9375rem] font-bold leading-snug [overflow-wrap:anywhere]">{recipe.name}</span>
                </span>
                <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--faint)' }} />
              </button>
            ))}
          </Card>
        </section>
      )}

      <EggTimer />

      {rest.map(({ label, recipe }) => (
        <Card key={label} className="!p-0 overflow-hidden" label={`${label}: ${recipe.name}`}>
          <div className="flex items-center gap-3 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ background: 'var(--card-2)' }}>
              <RecipeGlyph recipe={recipe} size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>{label}</p>
              {/* Wraps instead of truncating: at phone width the Start cooking
                  button squeezes this column, and a dish name cut to
                  "Coconut Chic…" hides the very thing you are about to cook. */}
              <p className="text-[0.9375rem] font-extrabold leading-snug">{recipe.name}</p>
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
                <Clock size={11} className="inline" /> {formatCookTime(recipe.time)}
                {recipe.kcal ? ` · ${recipe.kcal} kcal` : ''}
                {recipe.costPerServing ? ` · ${gbp(recipe.costPerServing, { always: true })}/serving` : ''}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Start cooking ${recipe.name}`}
              onClick={() => openRecipe(recipe, { startCooking: true })}
              className="press pill-btn pill-btn-soft shrink-0 !min-h-0 !px-4 !py-2.5 text-[0.8125rem]"
            >
              Start cooking <ChevronRight size={14} />
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}
