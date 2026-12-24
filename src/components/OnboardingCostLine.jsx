import { planCostFor } from '../lib/mealplan.js';
import { gbp } from '../lib/utils.js';

/**
 * What the picked first dinners cost at the household size, using the same
 * costPerServing × people formula as the plan header. Shown only when every
 * picked dinner has a cost estimate, so the total never silently understates.
 */
export default function OnboardingCostLine({ recipes = [], household = 1, budget = 0, picked = 0 }) {
  if (!recipes.length || recipes.some((recipe) => !(Number(recipe.costPerServing) > 0))) return null;
  const cost = planCostFor(recipes, household);
  if (!(cost > 0)) return null;
  return (
    <p className="mt-1 text-[0.75rem] font-bold">
      About {gbp(cost, { always: true })} for {picked === 1 ? 'this dinner' : 'these dinners'}{Number(budget) > 0 ? ` · your weekly budget is ${gbp(Number(budget))}` : ''}
    </p>
  );
}
