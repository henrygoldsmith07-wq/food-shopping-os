import { useMemo } from 'react';
import { ChefHat, ChevronRight, Clock, Plus } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { MEAL_SLOTS } from '../data/plan.js';
import { RECIPES } from '../data/recipes.js';
import { formatCookTime, gbp } from '../lib/utils.js';
import { RecipeGlyph } from './recipe-icons.jsx';
import EggTimer from './EggTimer.jsx';
import { Card } from './ui.jsx';

/**
 * Cook is a tab, not a hunt: the meals planned for today, each one able to
 * start its cooking mode in a tap. Nothing planned yet reads as an action —
 * plan something — rather than an empty screen.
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

  return (
    <div className="px-5 pt-5 pb-6 space-y-3">
      <EggTimer />

      {rows.length === 0 && (
        <Card className="!p-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: 'var(--card-2)', color: 'var(--faint)' }}>
            <ChefHat size={22} />
          </div>
          <p className="mt-3 text-[1rem] font-extrabold">Nothing planned to cook today</p>
          <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Plan a meal and it will be waiting here, ready to start.
          </p>
          <button
            type="button"
            onClick={() => goTab('plan')}
            className="press mx-auto mt-4 flex w-full max-w-full flex-wrap items-center justify-center gap-2 rounded-xl px-2.5 py-3 text-center text-[0.9375rem] font-extrabold wrap-anywhere"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <Plus size={16} /> Plan something
          </button>
        </Card>
      )}

      {rows.map(({ label, recipe }) => (
        <Card key={label} className="!p-0 overflow-hidden">
          <div className="flex items-center gap-3 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[1.375rem]" style={{ background: 'var(--card-2)' }}>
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
              className="press inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2.5 text-[0.8125rem] font-extrabold"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              Start cooking <ChevronRight size={14} />
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}
