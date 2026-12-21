# Inspicado follow-up review — 17 Dec 2026

Second pass on the brief in `docs/inspicado-review-2026-12-15.md`. That pass
built ticked chips, wrapping names and pack dates. This pass takes the two
ideas that pass parked with reasons (by-recipe list grouping, recipe-detail
header) and checks whether the reasons still hold, plus two new sources
checked today. All changes below are local and uncommitted on
`local-improvements`; nothing was pushed, merged or deployed.

## Access today, stated plainly

- **Inspicado was offline on 17 Dec.** Both https://inspicado.com and a direct
  app URL (https://inspicado.com/apps/1593779280/recime) returned the site's
  own "we'll be back" notice (HTTP 503, heavy bot traffic, servers melting).
  No new Inspicado screens were inspected today, and none are claimed.
- The Dec 15 captured screens in `inspicado-research/` (this workspace, not
  the repo) were re-read today: Crouton (4), Recime (16 onboarding screens),
  MyFitnessPal (8), Yazio, NYT Cooking, Epicurious, Kitchen Stories,
  SideChef and OLIO (4 each). Observations from those are marked
  "previously captured, re-read 17 Dec", never "seen today".
- Full Inspicado libraries needed its login on Dec 15; no login was used in
  either pass. No competitor app was run signed-in. Docs and official pages
  below are vendor descriptions, not hands-on tests.

## Examples re-read or newly checked, one by one

| Product | Link | Screens or source actually inspected | Status |
|---|---|---|---|
| Paprika | https://www.paprikaapp.com/ | Official site (Dec 15 pass): lists by aisle **or by recipe**, pantry grouped by expiry month | Previously captured; the by-recipe idea is the one built in this pass |
| Crouton | https://inspicado.com/apps/1461650987/crouton | 4 captured screens re-read 17 Dec: welcome; All Recipes with search over "Recipes, Ingredients and More" and a dismissible "Add recipes from anywhere" prompt; Meal Plan week, each day "No recipes" with a + button, today outlined; Settings list | Previously captured, re-read |
| Recime | https://inspicado.com/apps/1593779280/recime | 16 captured onboarding screens (Dec 15): goals, frequency, import-from-anywhere share preview, progress bar | Previously captured; URL re-tried 17 Dec and unreachable |
| Mealie | https://github.com/mealie-recipes/mealie/blob/mealie-next/docs/docs/documentation/getting-started/features.md | Official docs fetched directly 17 Dec: shopping lists link recipes per item (a "pot" toggle shows the linked recipe), labels can be by store, tool or recipe, checked items can be expanded and unchecked; meal planner serving sizes adjustable from the planner | Directly read today (docs, not the app) |
| Grocy | https://grocy.info/ and https://github.com/grocy/docs/blob/master/tutorials/food.md | Official site and food tutorial read 17 Dec: minimum stock amount per product, "add products below min stock" to the shopping list, a recipe "Due Score" for using up stock that is due soon | Directly read today (site/docs, via search excerpts plus the tutorial text) |

## What each example informed

### Paprika and Mealie: group the list by dish, not only by aisle

- **Problem.** Before a shop, a household wants to answer "is everything for
  Thursday's curry actually on the list?", which an aisle walk cannot show.
- **What they do.** Paprika offers lists grouped by aisle or by recipe.
  Mealie links each list item back to its recipe(s) and lets labels be by
  recipe. Both are vendor descriptions; Grocy's tutorial was read the same
  way. *Inferred from docs, not driven in the apps.*
- **Forq before.** Aisle-grouped only, in walking order per shop. Every
  plan-derived row already carried its dishes (`sourceRecipes`, older
  `fromRecipe`, and current-plan `allocations`), so the data existed; only
  the view was missing. This was parked on 15 Dec as "implementable later".
- **Built.** A **By aisle / By dish** toggle on the Shop list (`groupByDish`
  in `src/lib/shopping.js`, toggle in `src/components/ShopTab.jsx`):
  - Default stays **By aisle** (the walking order), and the toggle disappears
    once shopping mode starts, because a trolley needs aisles, not dishes.
  - By dish groups under the row's first dish, using today's plan
    allocations before the recipes the row was generated from, so a changed
    plan does not group under a dish nobody is cooking any more.
  - A shared ingredient (onions for two dinners) appears **once**, under its
    first dish. Its "Why am I buying this?" details still list every meal
    that needs it, which is where the other dish is visible. Duplicating the
    row per dish was rejected: one tick would leave the second copy looking
    unbought.
  - Rows with no dish (added by hand, scanned, favourited, restocked) keep a
    final **No dish attached** group instead of vanishing or being guessed
    into a dish. If *every* row is like that, the screen says so in words.
  - The choice is a view only: it is not saved, syncs nowhere and changes no
    stored data. Copying the list as text follows the view on screen, and
    the export sheet no longer claims the text is always in aisle order.

### Crouton and the Dec 16 menu slips: recipe detail leads with the dish

- **Problem.** The recipe cards were rebuilt as menu slips on 16 Dec (dish
  first, "You have …", "Per serving …"), but the detail page still opened
  with a 224px grey banner holding one centred glyph. On a phone the dish
  name, and whether it was cookable tonight, sat below the fold.
- **What Crouton shows.** Its recipe tiles put the dish name over the photo
  with servings and time in a pill; Forq has no dish photos and deliberately
  removed generated art from the cards, so the adaptation is the ordering,
  not the artwork. *Directly visible in the captured screens.*
- **Built.** `src/components/RecipeDetail.jsx`: the banner is gone. Back and
  favourite sit in a plain row, then the header card leads with the dish
  name, cuisine and servings, and carries the same two ticket rows as the
  cards — **You have … 3 of 7** (in the good colour when it is all of them)
  and **Per serving … £x**, or the honest **Cost estimate unavailable** when
  there is no cost. The cost also left the meta line, where it duplicated
  the ticket row (and printed £0.00 when unknown). Nothing else on the page
  moved: rating, journal, folder, nutrition, ingredients, swaps, schedule,
  method and share are all still there, in the same order.

### Mealie planner servings and Grocy minimum stock: checked, parked

- **Mealie** lets each planned recipe carry its own serving size, adjusted
  from the planner, and the shopping quantities follow it. Forq scales
  servings on the recipe page but a plan slot has no serving size of its
  own. Adding one is a stored-data change touching plan generation,
  leftover maths and sync, so it is **parked** until there is evidence
  households actually re-portion per slot. *Docs read today; no app driven.*
- **Grocy** warns from a per-product minimum stock amount and can add
  everything below it to the list in one go. Forq instead flags rows running
  low and suggests restocks from the household's own receipt rhythm
  (`recurringStaples`), and never invents a minimum the user did not set.
  A user-set minimum per pantry product would be new stored data; **parked**
  with the same reason. Its recipe "Due Score" overlaps Forq's existing
  use-first/waste-first ranking, so nothing was copied from it.

## Coverage and limits of this pass

- Inspicado: unreachable today (503 offline notice, both URLs tried). All
  Inspicado observations above are the Dec 15 captures, re-read, plus the
  Dec 15 record in `docs/inspicado-review-2026-12-15.md`.
- New today, read directly: Mealie's features documentation on GitHub.
  Grocy's homepage and food tutorial were reached via search excerpts and
  the tutorial text; treat Grocy rows as *partially reviewed*.
- Paprika, AnyList, Mealime, SuperCook, Bring! and NoWaste were reviewed on
  official sites on 15 Dec (see that review) and were not re-opened today.
- Not accessed in either pass: any competitor's signed-in native app, any
  Inspigado library behind its login, and physical devices.
- No traffic or usage baseline exists in the repo, so no lift from either
  change is claimed. Whether "By dish" gets used is exactly what a future
  look at the screen (or a coarse count) would tell us; none was added here.
