import { CalendarDays, Leaf, Package, ShoppingCart, UtensilsCrossed, Wallet } from 'lucide-react';

export const ENTRY_GOALS = [
  { id: 'plan', title: 'Plan my meals', text: 'Choose a few dishes and build your week.', Icon: CalendarDays },
  { id: 'shop', title: 'Build a shopping list', text: 'Get one clear list, organised by aisle.', Icon: ShoppingCart },
  { id: 'pantry', title: 'Use food I already have', text: 'Start with your kitchen and waste less.', Icon: Package },
  { id: 'budget', title: 'Spend less on my food shop', text: 'Set a weekly budget and see what the list costs.', Icon: Wallet },
];

/**
 * "What's holding you back?" — the second onboarding question (Bevel
 * playbook, 29 Dec 2026). Every answer routes to a real Forq feature and
 * shows a preview of the payoff; nothing here promises a saving or a number
 * the app cannot actually produce.
 */
export const BLOCKERS = [
  {
    id: 'double-buy',
    title: 'I buy things I already have',
    feature: 'Pantry check',
    payoff: 'Forq subtracts confirmed pantry stock before it writes the list, so what is already in your kitchen stays off it.',
    preview: 'pantry',
    Icon: Package,
  },
  {
    id: 'what-to-cook',
    title: 'I don’t know what to cook',
    feature: 'Tonight’s pick',
    payoff: 'One dish for tonight, picked from what you have, with the reasons written underneath — never a wall of recipes.',
    preview: 'tonight',
    Icon: UtensilsCrossed,
  },
  {
    id: 'overspend',
    title: 'I spend too much on food',
    feature: 'Budget headroom',
    payoff: 'Your list is priced against your weekly budget before you leave the house, so you see what fits and what does not.',
    preview: 'budget',
    Icon: Wallet,
  },
  {
    id: 'waste',
    title: 'Food goes off before I use it',
    feature: 'Use-first',
    payoff: 'Anything near its date is flagged and planned into a meal before it turns, so less goes in the bin.',
    preview: 'waste',
    Icon: Leaf,
  },
];

export const STEP_META = [
  { label: 'Your start', title: 'Welcome to Forq', note: 'Make this week yours from the first tap.' },
  { label: 'Your kitchen', title: 'A little context', note: 'Just enough to make the first list fit.' },
  { label: 'Your first action', title: 'Your first win', note: 'Choose where Forq should take you first.' },
];

export const GOAL_FINISH = {
  plan: { title: 'Choose your first dinners', note: 'Pick a few meals and see them placed into your week.', actionLabel: 'Next: meal plan', description: 'Forq will open the home screen, where you can run the week loop for your selected dinners.' },
  shop: { title: 'Build your first list', note: 'Choose a few dinners and Forq will turn them into one clear shopping list.', actionLabel: 'Next: shopping list', description: 'Forq will open the home screen, where you can review your list or plan dinners to make one.' },
  pantry: { title: 'Start with your pantry', note: 'Add a few things you already own. Forq will use confirmed stock when it builds your next list.', actionLabel: 'Next: pantry', description: 'Forq will open the home screen, where your first action is to add confirmed pantry stock.' },
  budget: { title: 'Choose your first dinners', note: 'Pick a few meals and Forq shows what they cost against your weekly budget.', actionLabel: 'Next: budget', description: 'Forq will open the home screen with your budget in view, so the first list you build is measured against it.' },
};
