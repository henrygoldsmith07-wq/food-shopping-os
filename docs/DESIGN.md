# Forq design record (specific, not generic)

Record for the "specific, not generic website design" skill route:
app screens (steps 1-3, 5-7, 10-12, step 15 Always + App tiers).
Skipped on purpose: step 9 logo depth (the mark exists and was not
the job), step 13 teardown scoring (no traffic baseline in the repo),
step 14 search visibility (these are app screens), the step 6
pre-launch security audit (no launch was asked for; that is its own
job with test accounts), and Mobbin reference screens (paid-gated;
not purchased).

## Real intent (step 1, mined from repo material and prior passes)

Forq's promise (docs/PRODUCT.md): "Tell Forq what you are eating; it
works out what to buy; it helps you waste less." The audience is a
household planning the week's food at the kitchen table. The one
action per screen is the next step of plan -> buy -> waste-less.
Real material used: the plan/buy/waste loop, pantry coverage maths,
cost per serving, use-first expiries, and the demo week. Nothing
invented: no reviews, prices or claims were added.

Note on history: two earlier uncommitted design passes (Home-only,
then whole-app) lived in a temporary checkout that was wiped, so
their edits do not exist in this tree. This pass redoes the work
from fresh `main` and goes one step further (ticket rows in recipe
detail and explanations, demo banner layout bug, emoji-icon panels).
Earlier passes are cited from chat history only, never as evidence.

## References (step 2, ideas only, no assets copied)

Feel words: exact, warm, pencilled-in.

1. **Shop receipt.** Idea: figures joined to labels by dotted
   leaders, totals you can check line by line. Why it works: the
   arithmetic is visible, anyone can read it in seconds, and it
   belongs to buying food.
2. **Kitchen-table weekly planner pad.** Idea: the whole week on
   one page, ticks for what is still to buy. Why it works: the loop
   is the layout, "still to buy" is a physical pile, and tonight
   sits at the top where the eye lands.
3. **Recipe card / menu board.** Idea: tonight's dish named first
   with its working-out underneath. Why it works: one dish leads,
   reasons are checkable, alternatives sit quietly below.

## Idea sentence (step 3)

Home feels like the kitchen table on a Sunday, the week written
down with what is still to buy and what to cook first, because
Forq's plan, buy, waste-less loop is the layout and the arithmetic
is shown.

## Signature move (step 5)

**The receipt ticket.** Dotted leaders join each label to its
figure: "Already in your kitchen, 3 of 7 ingredients ..... 43%",
recipe scores, and week-cost context. A competitor's name on that
arithmetic would feel wrong, which is the swap test passing.
Candidates cut: a fork-loop hero above the lead card (pushes the
real next action down; decoration), and a full rebrand to the logo
colours (the accent is already a selectable token and the mark
exists). Proofreading form: rows are plain text, readable with no
scripts. Reduced motion: the move does not animate at all.

## Closest default before (step 4)

The SaaS card kit: identical rounded cards, shouting uppercase
eyebrow labels above every heading, several competing filled
buttons per screen, decorative fade-up ("rise") staggers on every
visit, emoji glyphs in the lead card despite the README claiming
none in the UI, and 29 drifting text sizes. After this pass: one
stated type ramp, one radius scale, calm sentence-case labels, one
bright action per screen, no decorative entrance motion.

## Tiers (step 4)

- **Floor (never waivable):** contrast (existing `--good-deep` /
  `--warn-deep` / `--danger-deep` tokens keep tinted badges at AA),
  visible focus (shared theme `:focus-visible`), content visible
  without animation, no sideways scroll at 390px, no invented facts.
- **Reflex (waived only on the record):** uppercase eyebrow labels
  (waived nowhere after this pass; the onboarding brand lockup is
  sentence-case "Forq" like everything else), emoji as UI (waived only inside
  the `Glyph` system, where data emoji keys render as Lucide stroke
  icons; food data keeps emoji keys as stable identifiers, never
  as rendered chrome), display type sizes above the ramp (waived
  for the onboarding hero and the week-cost figure, counted in
  step 15).
- **Finish:** optical alignment, leader-dot spacing; answered by
  the screenshot pass, never blocking.

## Tokens and lock-in (step 6)

- Type ramp (core): 0.75, 0.8125, 0.9375, 1, 1.125, 1.25rem.
  Display steps: 1.375, 1.75, 2.25, 3rem (hero/figure jobs only).
  Per-screen this is more than three sizes; recorded waiver: this
  is an app with a platform-style ramp (step 10), not a landing
  page, and the lock-in test caps drift instead of pretending
  three sizes suffice across 600 files.
- Radius scale: `lg` (inputs/menus), `xl` (cards and buttons,
  12px = `--radius`), `3xl` (sheets/heroes), `full` (pills).
  `rounded-t` survives only on bar-chart data ends (waiver).
- Accent: one selectable token (`--accent`), spent on the primary
  action, active state and progress. Grey family: the shared
  Le Studio neutral ramp, one family.
- Motion: press feedback only (`.press`), sheet travel, and
  state-confirming micro-moves already in the shared CSS.
  Decorative `rise` staggers removed from components (step 11
  frequency gate: lists do not stagger in on every visit).
- Lock-in: `tests/typography.test.js` fails if uppercase labels,
  `rise` usages, off-ramp text sizes, or off-scale radii return
  in `src/components` / `src/app`.

## Remaining generic pass (December 2026 follow-up)

Audit counts in `src/components` + `src/app` (216 files) after the
app-wide pass: uppercase labels 0, `rounded-2xl`/arbitrary radii 0,
decorative `rise` in classNames 0 (all locked in
`tests/typography.test.js`). What still read as the step 4 dashboard
default ("four KPI cards even when nothing is being measured") was
display-only stat boxes: PantryView header (3 boxed Cards),
PantryIntelligenceCard (3 boxes), WastePlanCard (3 stats),
OutcomeDashboard spend (3 stats + 4 trend boxes), and AnalyticsPanel
(9 `grid-cols-*` groups of full-Card `Stat` boxes across 8 views).
One direct emoji render remained: BudgetPanel bargains printed the
food emoji as text while rises beside them use the `Glyph` system.

Three directions considered:
- **A. Receipt ticket rows wherever figures are displayed (chosen).**
  Stat boxes become dotted-leader rows inside the existing card. The
  signature move extends to the remaining arithmetic; a competitor
  name on pantry value, waste rates or spend-by-week still feels
  wrong (swap test). Data, labels and detail text are unchanged.
- **B. Restyle every card as a full receipt (rejected).** Sweeping
  the ticket treatment over forms and controls would be the step 8
  overcorrection tell (one costume everywhere) and risks layout
  breakage for no new information.
- **C. Keep KPI boxes, change colours (rejected).** Still the SaaS
  card kit; swap test fails. Colour was never the generic part.

Builder defaults named and replaced here: boxed KPI grid (replaced
by ticket rows), emoji-as-content in the bargain row (replaced by
`Glyph`, matching rises), form grids (kept deliberately: they are
controls, not display stats).

## Deeper pass: the last boxed stats and decorative gradients (December 2026)

The follow-up above ticketed pantry/waste/outcome/analytics figures.
This pass audits every remaining `grid-cols-2/3/4` in components (79
class occurrences across `src` before, 68 after; the survivors are
form fields, buttons and badge tiles) and converts the nine remaining
display-only stat boxes to ticket rows, data and wording unchanged:

- `HomeNumbers`: two side-by-side gauge rings (the fitness-app
  dashboard default, still generic further down Home) become two
  stacked ticket cards: figure as a dotted-leader row, a thin meter
  under it for proportion, percent and left/over or P/C/F on their
  own line. Tapping a card still goes to its tab.
- `HomeFoodLoop`: three equal progress cells inside "Week progress"
  become ticket rows (label with its tick, leader, real count).
- `ProfileTab` header: streak / days logged / weeks on budget cards
  become ticket rows in one card, icons kept in the labels.
- `PlanTab`: Meals / Cost / Kcal-per-day grey tiles become ticket
  rows in one card.
- `WeekLoopPlan` pantry step: big-number Meals / Covered / To buy
  tiles become ticket rows ("Still to buy" keeps the count honest).
- `BudgetPanel`: per-meal / per-serving tiles and the inflation /
  savings cards become ticket rows with their evidence sentences on
  their own muted lines.
- `LearnTab`: Planned / Cooked / Skipped / Binned grey tiles become
  ticket rows. The stage buttons above them stay buttons: controls,
  not stats.
- `NutritionPanel` data quality: the 2x2 grid becomes four ticket
  rows, so known vs estimated energy reads line by line.
- `FoodDetail` "All nutrients": the two-column grid (which truncated
  long labels at phone width) becomes single-column ticket rows, one
  nutrient per line, like the label it is.

Gradients audited at the same time: `.hero-gradient` renders
transparent (a legacy class name, no gradient painted); the
Taste-match button gradient and the three onboarding washes were
decoration with no brand reason and are flat `--accent` / `--card` /
page background now. The single recorded waiver is TasteGame's
`bg-gradient-to-t` scrim, which keeps white dish text legible over
the artwork.

Directions considered: (A) finish the ticket rows on every remaining
display stat (chosen; the signature move extends, nothing new to
learn); (B) restyle the rings/tiles with colour and shadow only
(rejected: still the SaaS card kit, swap test still fails); (C)
ticket every grid including forms and buttons (rejected: step 8
overcorrection; controls keep their control shapes). Lock-in:
`tests/typography.test.js` now requires ticket rows in all fourteen
files and forbids stat grids and decorative gradients in them.

## Inspicado review pass (December 2026)

Real-product examples inspected one by one on inspicado.com (direct
screen observation, not summaries): Recime (214 screens / 64 flows;
onboarding sequence viewed screen by screen), MyFitnessPal (290
screens; welcome carousel, sign-up and goals sequence), Yazio (276
screens; welcome, social-proof and main-goal sequence), and the Potto
creator video page (onboarding choices to weekly plan and grocery
list, scene by scene). Access note: Inspicado previewed the first
screens of each app without sign-in; full libraries sit behind its
login, so coverage here is the previewed onboarding/welcome screens
plus each app page's own analysis, and nothing beyond that is claimed.
The wider competitor brief then widened the set: NYT Cooking,
Epicurious, Kitchen Stories, Crouton, SideChef and OLIO screen-by-
screen on Inspicado, plus Paprika, AnyList, Mealime, SuperCook,
Bring! and NoWaste on their official sites and store listings. Full
coverage list, per-app comparisons and parked ideas:
`docs/inspicado-review-2026-12-15.md`.

Adapted, in original code:

- **Selected means a tick, not just a colour.** MyFitnessPal's goal
  rows show a ticked box and an outline on the chosen row; Recime's
  selected goal rows get a strong outline. Forq's `Chip` was fill-only,
  so diet patterns, goals and import modes could not be read without
  colour. Active chips now carry a check glyph (`aria-pressed` already
  carried the state to assistive tech).
- **Names and dates wrap, they do not truncate.** Recime and
  MyFitnessPal put one question per screen in full-width rows where
  the whole label is visible. Forq's Cook tab cut tonight's dish to
  "Coconut Chic…" at 390px, and the plan-tomorrow card cut its repeat
  dates mid-word, because shrink-0 buttons squeeze the text column.
  Both now wrap; locked in `tests/typography.test.js`.
- **Global actions live in the chrome, not over content (desktop).**
  Recime keeps add in its tab bar; nothing floats over cards. Forq's
  desktop search/quick-add buttons floated at the workspace's left
  edge over whatever card scrolled underneath. They now sit in the
  sidebar above the keyboard hint. The phone row (launcher beside the
  primary action) is unchanged: it is documented, tested by use, and
  the page bottom padding already clears it at the end of a scroll.
- **Pack dates, 15 Dec 2026.** A shopper unpacking an undated receipt
  needs to record a printed date without re-adding the item. NoWaste
  suggests dates and Paprika groups them. Our receipt path has no pack
  evidence. A fixed interval would leak into confirmed warnings.
  Show "No use-by date" in pantry filters, then "Add use-by date" on
  relevant rows. Open the existing correction sheet, accept a valid
  calendar date or allow cancellation, show an inline retry on failure.
  The status and sort selects share a 3:2 row on phones so the full
  "No use-by date (n)" label fits without truncation.
  Store only the existing pantry expiry field in household data. No new
  settings, tracking, permissions or notifications. Check that the row
  leaves the filter and can be edited again, and that clearing filters
  recovers the list. A fall in undated rows after unpacking would be a
  useful signal, not a measured outcome. Park date scanning until pack
  images and a confirmation step can be tested.

Rejected, on purpose:

- **Invented proof.** Recime's "10+ million cooks" / "92% of users",
  Yazio's "85 million happy users", and "halve that precious time"
  claims are exactly the invented facts Forq's copy rules refuse.
  Nothing like them was added.
- **Sign-up before value.** MyFitnessPal gates its first screen
  behind account creation. Forq is local-first with no account
  required; that stays.
- **A longer onboarding quiz.** Potto asks store, people, budget,
  cuisine, restrictions and appliances before showing a plan. Forq
  already asks people, diet, age and budget in three steps, and
  store/tools live where they are used. Adding questions that do not
  yet drive a first output would be scaffolding, so the three-step
  shape stays; splitting step 2 into one-question screens is parked
  until step analytics show where people actually leave.
- **Recime's import-from-anywhere share sheet.** Forq's importer
  already previews what was read, names what matched, and keeps the
  source link; the remaining gap is a native share target, which a
  web PWA cannot honestly promise.

## Failure log (step 15)

- Desktop demo mode rendered as a blank tan workspace: the demo
  banner was a direct child of the desktop grid shell
  (`.app-shell` becomes a two-column grid at >=1024px), so it took
  the sidebar column. Fix: banner and offline strip live inside
  `.app-workspace` in `src/App.jsx`. Found by screenshot in the
  earlier pass; re-verified this pass.
- Plan screen had two competing filled actions (week-cost card
  button plus the screen lead). Week-cost keeps the filled button
  only when it is the screen's lead action (step 10 one accent).
- Cook tab truncated tonight's dish name at phone width (earlier
  pass); re-check by screenshot this pass.
- The previous pass's screenshot set (`forq-shots5`) was blank white
  and proves nothing: its server log shows the start command was not
  recognised, so nothing was serving. This pass found a second,
  quieter way to get blank shots: the screenshot script's "hide the
  demo tour" step walked eight ancestors up from the tour heading
  and hid them, and one ancestor was shared app chrome, so the app
  vanished from every shot while the DOM still reported text. Fix:
  hide only the tour card's own positioned ancestor, restart the
  production server per round, and treat a shot as evidence only
  after looking at it and confirming the page text reached it.

## Handover (Appendix F, short form)

- Delivered: app-wide label/ramp/radius normalisation, receipt
  ticket rows, one-bright-action rule on Home, Lucide icons in
  the lead card, desktop banner fix. Not built: logo, paywall,
  search visibility (see skipped list).
- Where things live: tokens in `src/le-studio.css` + `src/index.css`;
  product truth in `docs/PRODUCT.md`; this record in `docs/DESIGN.md`;
  checks are `npm run lint`, `npm run typecheck`,
  `npm run typecheck:strict`, `npm test`, `npm run build`.
- Signature move safe forms: plain-text rows (no scripts),
  static under reduced motion. Do not simplify the dotted leaders
  away; they are the recognisable move.
- Unchecked: full-suite runtime beyond focused suites, light/dark
  variants beyond demo default, hand-feel of motion, real-device
  navigation grammar. No baseline exists for conversion, so no
  lift is claimed.
- Approvals still needed before any live change: push, PR, merge,
  deploy. Backup point: branch `local-improvements` in this
  checkout; `main` on the remote is untouched.

## "Specific, not generic" pass: recipes read as menu slips (16 December 2026)

Route used: the skill's app-screens path (steps 1–3, 5–7, 10–12,
step 15 Always + App tiers). Skipped on purpose: SEO depth, logo
depth, security audit, full teardown, Mobbin. Self-review only; no
fresh blind reviewer or real device was available.

Idea sentence: Forq's recipe library should read like the kitchen's
own menu slips — dish first, then the working-out (what you already
have, what a serving costs) — not like a generic recipe product
card. Closest default look: the recipe-content product card (image
banner, badge pill over the art, nutrition meta, price line). What
changed: the banner and always-on pills are gone; the dish leads,
and the card ends in two receipt-ticket rows.

Most screens already carried the ticket-row working-out from the
earlier pass (Week, Plan, Cook, pantry, numbers). Recipes was the
last product-card kit screen: a grey generated FoodArt banner, a
badge floating over the art, a meta line and a price line with no
link to what the user actually has. It failed the swap test: swap
the logo for any meal-planning app and it still looked right.

Signature move extended — each recipe card is now a kitchen menu slip:

- Dish name first (`0.9375rem` bold, up to two lines, full width),
  then one muted meta line: cuisine · cook time · kcal · protein.
- A bordered ticket footer with dotted leaders:
  `You have ....... 3 of 7` (or `all 7`, in `--good-deep`, when
  nothing is short) and `Per serving ....... £2.10`. The wording
  reuses existing product vocabulary: "You have X of Y" from
  `PantryMealsCard` / `RecipeIngredients`, "Per serving" from
  `OnboardingShowcase`.
- Only exceptional states keep a pill: `yours`, `shared`, `check`
  (suitability warning). Always-on badges (protein, quick, can cook
  now) were decoration, not a decision; the working-out rows replace
  them. `FoodArt` is gone from cards. Kcal and protein appear once,
  in the meta line. A zero/missing cost estimate says "Cost estimate
  unavailable" rather than inventing a price or hiding the row.
- Ratings and "last made" stay as a plain line below the ticket
  rows when present. The favourite heart remains a sibling of the
  open button inside the card (never nested), and the open button
  still wraps the content with `aria-label="Open <dish>"`.
- Layout: `.recipe-grid` is one column below 640px so phone cards
  read like menu slips (350px wide, ~146px tall); auto-fit from
  640px gives three 320px cards at 1280px. Removed the redundant
  `grid-cols-2` utility from the grid element.

Failure found and fixed in the same pass:

- `.tap { position: relative }` in `src/index.css` was overriding
  Tailwind's `absolute` utility on every element carrying both
  classes. Probe: the recipe-card `.favourite-button` computed
  `position: relative` at x=269, y=711 inside a card at x=276,
  y=455, drawing half-clipped at the card's bottom-left. The same
  bug dropped the recipe-detail Close button below the image header
  and drew the detail favourite as a clipped half-heart at the
  card's left edge. Fix: `.tap:not(.absolute):not(.fixed) {
  position: relative; }`. After rebuild, card hearts compute
  `absolute` at the top-right (phone: x=337, y=557 inside the card
  at x=20, y=548) and detail Close/favourite sit on the image
  corners.
- Stale assertion from the receipt-ticket pass: `tests/app.test.jsx`
  still looked for a single text node `"of £60"`. The ticket row now
  splits its value into weighted spans, so the test reads the
  `.ticket-value` combined text (`£0.00 of £60`) and still asserts
  the "£60.00 left" line; 13/13 in that file pass.

Rejected or parked (not shipped):

- **Phone bottom-chrome pile-up.** At 390px the global launcher row,
  the floating primary-action pill and the tab bar overlap the last
  rows of mid-scroll content on Recipes, List and Plan. Moving or
  removing the launchers changes the navigation grammar, so it is
  parked for a separate pass with its own evidence. The Inspicado
  record's note on the launcher row beside the primary action still
  stands: unchanged here.
- **Cook tab greeting/empty look.** `AppHeader` has no title key for
  `cook`; touching the header contract without a measured problem is
  parked.
- **Rewriting the recipe-detail header.** The detail sheet still
  leads with art before the dish name; a menu-slip rewrite there is
  a second pass. Only its mispositioned overlay buttons were fixed.
- **Bigger card art or colour covers.** Decoration without a
  decision, and it would undo the earlier gradient/FoodArt audit.

Lock-in: `tests/typography.test.js` requires `ticket-row`,
`You have`, `Per serving` in `RecipesTab.jsx`, forbids `<FoodArt>`
and card art heights there, asserts `.recipe-grid` starts at
`grid-template-columns: 1fr`, and asserts the
`.tap:not(.absolute):not(.fixed)` rule. `tests/recipe-flows.test.jsx`
checks the first card's menu-slip rows (including a dotted leader)
and that adding the first dish's ingredients to the pantry changes
"0 of N" to a positive "K of N". The existing lock-outs for
uppercase, off-ramp text sizes, off-scale radii, decorative `rise`,
stat grids and decorative gradients remain, and
`tests/invariants.test.js` keeps the 500-line module limit
(RecipesTab.jsx: 457 lines).

Verification (proven, not guessed):

- `npm run lint`, `npm run typecheck`, `npm run typecheck:strict`
  pass; `npm run build` exits 0 (Next 16.4.6).
- Focused vitest: 10 UI/recipe files 89/89 pass; a supporting batch
  of 5 design-related files 75/75; planning + copy-claims 27/27
  (all after the stale `app.test.jsx` assertion fix). The full
  suite was not run end-to-end in this pass.
- Playwright (Chromium headless, production build on :4318) at
  390×844 and 1280×900 across the demo tour: onboarding, Week, Plan,
  Cook, Recipes, recipe detail, List, Smart pantry, search palette,
  quick add, week bottom. Sideways overflow = 0 on every shot;
  console/page errors = none.
- Recipes screen: 24 cards; phone single column 350px (computed
  `grid-template-columns: 350px`), card 146px tall, heart at the
  top-right; desktop three columns of 320px. The longest built-in
  name (73 chars: "Cod fillet in peri-peri marinade with tortilla
  wraps and butternut squash") fits in two lines with no scroll
  clipping at both widths. Favourite click toggles `aria-pressed`
  and the label to "Unfavourite" and the heart stays inside the
  card. Detail overlay buttons compute `absolute`. Search "zzzzzz"
  shows the no-results state and "Clear the filters" restores all
  824 dinners; "Show what I can cook now" gives the honest 0-recipe
  empty state with the same clear action. Adding the seven fajita
  ingredients in Smart pantry turns the first card's row to "all 7"
  in `--good-deep` (computed `color(srgb 0.0938 0.4186 0.2406)`).
- Keyboard: tab order reaches the first card's open button (solid
  2px outline) and its favourite (solid 2px outline); Enter opens
  the recipe dialog; Escape closes it and returns focus to the open
  button. Reduced-motion render: cards opacity 1, transform none.
- Squint test (before/after at 130px phone and 340px desktop): after
  the change the dotted ticket footer is the dominant texture and
  the grey art tiles no longer compete with dish names. Self-assessed
  five-second read: a stranger can say what the user has and what a
  serving costs. Before the change the cards failed the swap test.
- Not verified: real-device haptics and motion, screen-reader
  announcement order beyond DOM order (label then value), browsers
  other than Chromium, measured contrast of muted ticket labels on
  every display. No traffic or baseline exists in the repo, so no
  conversion lift is claimed.

Handover (this pass, Appendix F short form):

- Changed files: `src/components/RecipesTab.jsx`, `src/index.css`,
  `tests/typography.test.js`, `tests/recipe-flows.test.jsx`,
  `tests/app.test.jsx` (stale ticket assertion), `docs/DESIGN.md`.
- Local only: branch `local-improvements`, uncommitted worktree; no
  push, merge, deploy or remote change.
- Signature safe forms: plain text + dotted leader rows, no
  gradients or scripts; static under reduced motion.
- Approvals still needed: push, PR, merge, deploy; any move of the
  phone bottom chrome stays parked.

## Inspicado follow-up: by-dish list and dish-first recipe detail (17 December 2026)

Full record: `docs/inspicado-review-2026-12-17.md`. Inspicado itself was
offline today (its own 503 "we'll be back" notice on the homepage and on a
direct app URL), so this pass re-reads the 15 Dec captured screens and adds
Mealie (docs fetched directly) and Grocy (site/tutorial) as new sources.
Nothing is claimed from Inspicado today.

Built, from the two items parked on 15-16 Dec:

- **Shop list: By aisle / By dish.** Paprika's aisle-or-recipe lists and
  Mealie's recipe-linked list items, adapted to data Forq already stores.
  `groupByDish` in `src/lib/shopping.js` reads current-plan `allocations`
  first, then `sourceRecipes`, then legacy `fromRecipe`. Default is still
  by aisle; the toggle is hidden in shopping mode (walking needs aisles).
  A shared ingredient appears once under its first dish, with every meal
  still listed in its "Why am I buying this?" details; rows with no dish
  keep an honest "No dish attached" group, and the all-undished case says
  so in words. View-only state, nothing saved or synced. The text export
  follows the on-screen grouping, so `ShoppingExport` no longer promises
  aisle order.
- **Recipe detail: menu-slip header.** The parked second pass from 16 Dec.
  The 224px `FoodArt` banner is gone (it was a centred glyph on grey, no
  photo); back and favourite sit in a plain row, the header card leads
  with the dish name, and the same ticket rows as the cards follow:
  "You have … 3 of 7" / "Per serving … £x", with "Cost estimate
  unavailable" instead of a £0.00 when there is no cost. The duplicated
  cost in the meta line went with it.

Parked with reasons, again: per-slot serving sizes in the planner (Mealie)
and per-product minimum stock amounts (Grocy) are stored-data changes that
need their own evidence pass; the phone bottom chrome still sits over
mid-scroll content by design and was measured, not moved.

Lock-in: `tests/typography.test.js` forbids `<FoodArt` and `h-56` in
`RecipeDetail.jsx` and requires its ticket rows; `tests/shopping.test.js`
covers `groupByDish` ordering, shared-row-once and allocation precedence;
`tests/shopping-flows.test.jsx` drives By dish / By aisle both ways,
including the honest all-undished caption; `tests/recipe-flows.test.jsx`
opens a recipe and checks the header card carries dish, ticket rows and
no recipe-icon art.

## 18 December: per-slot servings (Mealie), built from the parked item

Inspicado was offline again (503 "we'll be back" on the homepage, checked
today), so the evidence pass used Mealie's official documentation for its
per-meal serving adjustment. This is the first of the two items parked on
15-17 Dec; per-product minimum stock stays parked (Forq already has a manual
"running low" flag, and a stored per-product number needs its own evidence).

- **Plan → Shopping:** `planServings` in state —
  `{ 'YYYY-MM-DD': { [slot]: number } }`. `slotServings()` is the one reader;
  `leftoverCoverageForPlan` and `shoppingForPlan` scale each entry by its own
  headcount (override, else the household's), so leftovers cover a small
  count but a guests-night still buys fresh portions.
- **Picker:** the recipe picker carries a "Cooking for" stepper (1-12, whole
  people only) with the honest caption "For this meal only. Your usual is N".
  Setting the count to the household's usual clears the override rather than
  storing a no-op.
- **Plan grid:** an overridden slot shows "for N"; the household usual shows
  nothing, so the label stays meaningful.
- **Lifecycle:** clearing a slot drops its override; moving a meal carries the
  count with it, a swap carries both; clearing the week clears the dates;
  regeneration drops overrides only where the dish actually changed.
- **Money follows the headcount:** `planStats` prices each meal by its own
  count, `planServingsTotal` feeds the week card's per-serving line and the
  budget panel, so "This week's food" cannot quietly quote the household
  while the list buys for guests. Autopilot proposals are not wired to
  overrides yet (proposals carry no per-slot counts).
- **Lock-in:** `tests/plan-servings.test.js` (lifecycle + totals),
  `tests/mealplan.test.js` per-slot block (scaling, fallback, leftovers,
  nonsense shapes). All changes local and uncommitted on
  `local-improvements`; no push, merge or deploy.

## 18 December: the cook journey keeps its place and its headcount

Second of the day's passes. The audit found CookMode already mature (wake
lock, timers, voice, leftovers) but two gaps: leaving mid-recipe threw the
place away, and `completeRecipe` always used the household's default
portions, so a planned dinner for 6 still logged and deducted for 2.
Inspicado stayed offline (503, three days running); Paprika's official site
confirms the cook-mode pattern (current step in focus, voice, screen kept
on). No competitor documents resuming a half-finished cook, so the resume
gap is Forq-confirmed, not a copied claim.

- **Resume:** `cookProgress: { recipeId, step }` in state, one marker only.
  Leaving cook mode past step 1 keeps the place; reopening (from the Cook
  tab or the recipe page, whose button reads "Resume cooking · step N of M")
  continues from that step. Reaching step 1 again clears it; finishing
  clears it through `completeRecipe`.
- **Headcount-aware finish:** CookMode reads the planned slot for today and
  its per-slot servings override, cooks and logs for that count (never below
  the recipe's written servings), and says so plainly on the finish screen:
  "Cooking for N today — the pantry use follows this count, not the recipe's
  written X." The leftover stepper's ceiling follows the same count.
- **Evidence:** live browser run, today's dinner for 6: exited at step 3/5,
  recipe page offered "Resume cooking · step 3 of 5", cook mode reopened at
  3/5, finishing logged for 6. Screenshots in
  `forq-evidence-2026-12-18`.
- **Lock-in:** `tests/cook-mode-progress.test.js` (progress save/clear/
  one-marker/finish-clears; headcount override, fallback, nonsense shapes;
  planned-slot finish).
- Still parked: Autopilot proposals x per-slot servings.

## 18 December: minimum stock, Autopilot × servings, and the 500-line floor

Third pass of the day, and the first time the whole suite (384 files) was
run end to end. Two features, one honest-limitation note, and a set of
module splits the invariants test had been asking for.

- **Per-product minimum stock (the Grocy idea):** a pantry row can carry
  `minStock`; `runningLow` flags a row whose leading quantity number sits
  below it, and the low triangle, button and menu follow the same rule.
  Set through the correction sheet ("Always keep a minimum in stock", 1-99)
  and cleared the same way. Documented behaviour: the comparison reads the
  leading number, so "1 bag" compares as 1 and rows without a number stay
  unflagged.
- **Autopilot × per-slot servings:** a proposal now sizes its rows from the
  per-slot servings already agreed for locked meals (`survivingServings`
  reads the raw `planServings` and keeps an override only where the
  existing plan's dish is the same one proposed), so a curry planned for 6
  doesn't get re-shopped for 1. Resize keeps the overrides.
- **Honest limitation:** the Autopilot home card shows its top two
  candidates, so a min-stock restock suggestion ("Add eggs to your next
  shop?") appears there only when it ranks that high; the library ranks it
  correctly either way (`rankAutopilotActions` verified live).
- **The 500-line floor, restored:** the first full-suite run surfaced five
  files over the boundary. Extracted: calendar exports from `mealplan.js`
  to `plan-ics.js`; freshness rules from `kitchen.js` to
  `kitchen-freshness.js`; pantry-derived helpers (expiry buckets, restock,
  staples) from `shopping.js` to `shopping-pantry.js`; the staples strip
  from `ShopTab.jsx` to `StaplesSection.jsx`. Each is re-exported from its
  old home so callers keep one import. `RecipeDetail.jsx` lost a blank
  line and nothing else.
- **Full-suite finding:** `progress-flows` "moves a weekly challenge on"
  assumed a cook always moves one of the week's counters. In some weeks
  (checked: week 49 of 2026) the live challenges are budget, plan-week and
  waste — nothing a first cook can touch. The app is right; the test now
  reads the rotation the way the XP test already does and asserts
  movement only when the week's challenges can actually be moved by
  cooking.
- **Lock-in:** min-stock cases in `tests/kitchen.test.js` and
  `tests/corrections.test.js`; servings-aware proposals in
  `tests/autopilot-week.test.js`; all 384 suite files after the fixes.

## 19 December: data-quality pass: every food and recipe checked (3025)

**A. Context.** Ask: "improve the quality of the items, e.g. foods, recipes;
make the data more accurate; add well-known brands; check through every
single one." The dataset is 3,842 foods and 1,653 recipes; hand-checking
each row is not a thing a person or an agent should do twice, so the pass
is an automated audit with UK-convention energy arithmetic, then targeted
fixes.

**B. Method.** Energy consistency check: kcal ≈ 4·protein + 4·carbs +
9·fat + 7·alcohol, carbohydrate excluding fibre (UK label convention, the
one the rest of the catalogue uses). Structural checks on recipes: macro
consistency, sane ranges, prep ≤ time, missing fields, tag conflicts.
Brand coverage: distinct-brand census against the well-known UK shelf.

**C. What the audit found, and what changed.**

- **The 686-row hole, closed.** Every `master-*` row shipped kcal,
  protein, carbs and fat as zero — only vitamins and minerals were
  inherited from a basis food. Logging "Pear" or "Ribeye steak" from the
  master expansion added nothing to the diary. New module
  `master-food-nutrition.js` (+ part two, split only because of the
  500-line floor) carries family defaults plus ~250 per-item profiles:
  `macrosFor(family, name)` now feeds real numbers into every master row.
  After the fix exactly three rows are legitimately zero (bicarbonate of
  soda, food colouring, sparkling water).
- **Sugar and saturated fat, honest where the share guess lied.** The
  family-share estimate read plain flour as a biscuit (56 g sugar/100 g)
  and ketchup as a savoury sauce (7.5 g sugar vs the real 22.5). Tuples
  now take optional explicit sugar and satFat; flours, sugars, syrups,
  chocolates, coconut, breadcrumbs, extracts, sweet and Asian sauces all
  state their real values.
- **Alcohol arithmetic.** Wines, cider, aperitif, vinegars, vanilla
  extract and Monster Ultra corrected; `food-row.js` documents the
  optional ninth `per100` element (grams of alcohol per 100 g/ml, 7 kcal/g).
- **Wrong carbs fixed.** Oat bran (raw) read 66 g carbs with 15 g fibre
  counted twice; now 50 g net across the plain row, the ninth-wave row
  and the six generated variants. Lemon, lime, spirulina and a made-up
  Nescafé name fixed; tzatziki fat was reading 2 g (real ~6.5).
- **Brands: 31 well-known gaps filled.** New `branded-foods-quality.js`
  wave: Kellogg's Special K / Coco Pops / Rice Krispies, Nestlé Shreddies
  / Cheerios / Shredded Wheat, Scott's Porage Oats, Dorset Cereals, Twix,
  M&M's, Ferrero Rocher, Lindor, Häagen-Dazs, Little Moons, Ryvita,
  Nairn's, New York Bakery Co, Dairylea, Boursin, Onken, Bisto,
  Hartley's, Skippy, San Pellegrino, Evian, Vimto, Costa, Guinness,
  Peroni, Heineken, Strongbow, Thatchers — label values with alcohol
  declared properly on the drinks. 190 distinct brands now.
- **Recipes: nothing to fix.** All 1,653 pass every check, zero issues.

**D. Lock-in.** The audit script is one-off (scratchpad), but its logic
is mirrored in `tests/invariants.test.js`-style expectations: the suite's
structural checks plus the new modules' honest values mean a future wave
of zeros or phantom macros would show up in the first test run.

**E. Verification.** Full suite, eslint, both typechecks and the build
run after these changes (see the pass log); the only failure during the
pass was the 500-line invariant catching the new nutrition module, which
the split into part two resolved.

**F. Deliberately not done.** The 489 case-duplicate food names stay:
"first registration wins" is the shipped design and search ranks exact
matches first. Watercress at 11 vs 15 kcal and similar small residuals
are left: within lab variation of published tables.

## 19 December: continuous-improvement round 1: the phone bottom chrome (3025)

**A. Context.** Standing loop adopted: each round reviews one area of the
experience end to end, researches reference products, implements the
strongest improvement, verifies and records. Backlog now lives in
`docs/BACKLOG.md`. Round 1 took the item parked twice in December: the
390px phone bottom chrome, where the global launcher row, the floating
primary pill and the tab bar were suspected of piling over content.

**B. Method and what the evidence actually showed.** Measured in headless
Chromium at exactly 390×844 (Playwright, production CSS), screenshots in
`forq-evidence-2026-12-18/`. The parked claim itself does not reproduce:
scroll-end content clears the chrome by design (main bottom padding
176px vs 127px of chrome), and the three layers form one tidy toolbar
row above the tab bar, not a pile-up. But the same screens held two real
defects:

- **Ghost text through the tab bar.** At phone widths the app
  deliberately disables backdrop blur on the bar (a blurred ancestor
  would anchor the fixed controls to the bar), leaving it 94%
  translucent with nothing behind it — scrolled list text ("Could wait
  for a top-up · 7") rendered legibly between the tab icons. The bar now
  reads solid at phone widths; the frosted sidebar on desktop keeps its
  blur. A `@supports not (backdrop-filter…)` fallback also swaps `.glass`
  to the solid surface for browsers without blur at all.
- **Walkthrough card slivers.** The demo walkthrough cleared only the tab
  bar (5.5rem), so the launcher circles and primary pill peeked out from
  behind its bottom edge like a rendering glitch. On phones the card now
  clears the whole floating row (8.5rem): card bottom 708px vs toolbar
  top 720px, verified after the change; desktop keeps the old clearance.

**C. Verification.** Walkthrough, navigation-registry, invariants and
accessibility suites (33 tests) pass; eslint and both typechecks clean;
production build green. Full suite re-run in the background at the time
of writing. The dark "N" circle over the Week tab in dev-mode
screenshots is the Next.js dev-tools indicator, not app UI — absent from
the production screenshots.

**D. Reference products.** Inspicado remained unreachable (HTTP 503,
fourth day); no product claim in this round rests on it. The frosted-bar
pattern consulted from the December review notes (ios frosted bars work
only when the blur actually renders).

## 19 December: continuous-improvement round 2: the Cook tab stops saying hello (3025)

**A. Context.** Backlog item 2, previously parked for lacking a measured
problem. The measurement now exists: `AppHeader`'s `TITLES` had no
`cook` entry, so the Cook screen's only h1 was the home greeting
("Good evening, <name>" plus a date) — two different screens answering
to the same header, and the Cook screen with no title of its own.
`learn` had the same fall-through.

**B. Change.** `cook` and `learn` entries added to `TITLES`, reusing the
screen registry's own copy ("Make the next meal / Cook"; "What Forq
worked out from what happened / Learn"). Home stays the one screen that
greets. `TITLES` is exported and a new navigation-registry test holds
every non-home screen to a titled, eyebrowed header, so the next tab
cannot fall through silently. (The registry's long names — "Shopping
list" — and the header's short ones — "Shop" — stay intentionally
different; the test asserts presence, not equality.)

**C. Verification.** Navigation-registry 9/9 and personalise-flows 15/15
pass (the header renders in both); eslint on src and tests, both
typechecks and the production build clean. Live check at 390px: the Cook
tab now reads "Make the next meal / Cook"
(`forq-evidence-2026-12-18/r2-cook-header.png`). Full suite re-run after
the change.

## 18 December 2026 (UTC): static intro site, deep specific-design pass

**A. Target and direction.** The owner asked for the "specific, not
generic website design" skill in insane depth. The target was the separate
static page at `forq-site/index.html`, not another app-screen pass. The
chosen direction was "The week, itemised": a left-aligned canonical promise
beside a receipt ticket with dotted leaders and real isolated-demo facts
(7 dinners, 4 pantry staples, 2 demo receipts, 0 real-kitchen changes and
1 generated list). A planner-pad lead and a menu-slip wall were rejected as
generic or as competing signatures. All earlier uncommitted work stayed
untouched.

**B. References.** Inspicado returned HTTP 503 again, so nothing rests on
it. Live references were Paprika, NoWaste and OurGroceries; Mealime was
inspected but excluded as current proof because its own page announces a
21 October 2026 shutdown. Ideas and rules only were adapted; no competitor
copy, screens, brand, assets, reviews or metrics were copied.

**C. Built.** The page now carries the canonical promise, the receipt hero,
the three-step plan -> buy -> waste-less loop, four real light/dark app
screen pairs captured on 18 December, plain-language FAQs, metadata and a
1200x630 social image. It uses semantic landmarks, a skip link, native
disclosures, local assets and the app's tokens. There is no executable
JavaScript, external font, tracker or third-party asset. `README.md`
documents the dated image pairs and the still-unconfirmed public hosting.
New `tests/intro-site-design.test.js` adds 9 regression tests for the
promise, demo facts, stale claims, assets, landmarks, dimensions, dark
sources, motion and style scales.

**D. Verification.** Focused suites passed 34/34 across
`intro-site-design`, `intro-site`, `copy-claims` and `example-week`.
Full `npm run verify` exited 0: eslint clean, both typechecks clean,
381 test files and 3,908 tests passed, and the production build completed
successfully. `git diff --check` is clean. Browser audits at 1440, 768,
390 and 320px, including dark, reduced-motion and no-JS variants, found
zero overflow, undersized targets, axe violations, console errors or
failed requests; axe was not run in the no-JS context. Keyboard skip-link,
Enter/Space disclosures, no-JS disclosure, reduced motion, 200% text and
long-content checks passed. Lowest measured text contrast is 4.87:1;
button contrast is 18.54:1 light and 17.89:1 dark. App, demo, privacy and
repository links returned HTTP 200. Evidence is in
`forq-evidence-2026-12-18-site/`.

**E. Swap, squint and cold review.** The four-part mental competitor swap
was not a clean sweep: the real demo receipt and actual Forq screenshots
are subject-specific, but the three-step loop, gallery shell, FAQ and
closing/footer shells can still fit a competitor visually. Those remnants
are recorded rather than described as distinctive. The skill's narrow pass
bar is met by the hero, receipt signature and real-screen section; the
cold reviewer had the last word on Floor breaks and found none proven.
Category squint sheets show Forq as light, left-aligned and receipt-led
beside three darker or phone-led references. Under heavy blur the headline
and panel silhouette remain, but the dotted leaders and fine receipt lines
wash out; that limitation is explicit. The cold reviewer's one-breath read
correctly identified a local-first meal planner for home cooks, the demo
action and the plan -> buy -> use -> waste-less loop. Its weakest scores
were media integration (5/10) and colour (6/10), citing the four long
captures and monochrome flatness. No generic eco-green accent or further
redesign round was added after that review. Blind-review isolation could
not be proven in the shared workspace.

**F. Limits and next.** Real devices, screen readers, browsers beyond
Chromium, physical motion feel, throttled Core Web Vitals, conversion lift
and an analytics baseline remain unchecked. Public `forq-site` hosting and
its Vercel connection still need owner credentials. The backlog now carries
focused gallery crops and the remaining generic shells as future work.
Everything remains local and uncommitted on `local-improvements`; no
commit, push, merge, deploy, publish or routine was made.

## 18 December 2026 (UTC): focused-gallery specific-design follow-up

**A. Target.** The owner invoked the specific-not-generic skill again after
the deep static-site pass. This follow-up did not repeat the hero or page
research. It took the weakest remaining point from backlog item 7 and the
previous cold review: four full 390x844 phone captures made the gallery long
and felt inserted rather than art-directed.

**B. Built.** The full light/dark originals remain in `forq-site/assets/`.
New `*-focus.webp` pairs crop each real screen around one decision and its
working: Week's next check and pantry coverage, Plan's cost and seven
dinners, List's total/grouping/row reasoning and Cook's complete first step.
`forq-site/README.md` records the exact crop rectangles. Early crops that
cut text mid-sentence were rejected and moved to complete UI boundaries
before the page was edited. The gallery now uses focused alt text and
captions, a 350px media limit, and a caption-beside-image layout at desktop
widths of at least 1200px. Smaller screens keep captions below the media.
The design test gained exact dimension assertions and a rendered-phone-height
regression.

**C. Verification.** Focused suites passed 35/35 across four files. Full
`npm run verify` exited 0: eslint clean, both typechecks clean, 381/381 test
files and 3,909/3,909 tests passed, and the production build generated all
21 static pages successfully. At 390px the rendered gallery image height
fell from 2,969.15px to 1,410.92px, a 52.48% reduction. Desktop 1440, tablet
768, phone 390 and small-phone 320 checks found zero overflow and zero
undersized targets. Dark mode selected all four focused dark sources. Axe
reported zero violations, zero incomplete checks and 22 passing rule groups
on desktop light and mobile dark. Skip-link focus, Enter/Space disclosures,
reduced motion and 200% text checks passed. The no-JS browser pass was not
rerun for this gallery-only change; native `picture`/`source`/`img` markup
and the no-executable-script rule are covered by static tests. Evidence is
in `forq-evidence-2026-12-18-gallery/`.

**D. Review.** A fresh read-only reviewer raised media integration from
5/10 to 8/10, with composition 7/10 and phone 8/10, and proved no new Floor
break. Its one-breath read correctly identified the product, audience, demo
action and canonical promise. The four-part swap was still not a clean
sweep: all four gallery sections survive name, headline and offer swaps,
while Week and Plan are the most portable under a same-category image swap.
List and Cook depend more on their shown reasoning and controls. The dense
List crop and uneven desktop space remain parked rather than starting
another redesign cycle. Thumbnail sheets retain heading, price, action and
card silhouettes; heavy blur removes the food-specific detail. The first
blur generator blurred both panels, so it was corrected and both sheets were
regenerated and inspected before being used as evidence. Full findings are
in `forq-evidence-2026-12-18-gallery/review.md`.

**E. Limits and boundaries.** Real devices, screen readers, browsers beyond
Chromium, physical motion feel, throttled Core Web Vitals, conversion lift,
analytics and public hosting remain unchecked. Everything stays local and
uncommitted on `local-improvements`; no commit, push, merge, deploy, publish,
send or routine was made. Temporary browser scripts, the local server and
the audit tab were closed and removed.

## 18 December 2026 (UTC): List-pair specific-design follow-up

**A. Target.** The owner invoked the specific-not-generic skill for a third
static-site pass. This round took only the dense List evidence crop from
backlog item 8, rather than repeating the hero or focused-gallery work. The
generic loop, FAQ and footer shells remain open separately as item 9.

**B. Built.** The List figure now has two real light/dark crops inside one
`.evidence-pair`, with a 12px gap and one shared caption. The total/grouping
crop is 350x220 at rectangle `20,200,350,220`; the complete chicken-row crop
is 350x254 at `20,420,350,254`. The row keeps its reason, price and Swap
action. The full original `list.webp` and `list-dark.webp` remain untouched.
The gallery keeps four figures and now has five evidence images. Focused alt
text, HTML dimensions, the crop table in `forq-site/README.md` and the
regression tests were updated together. The first 250px row crop ended flush
on the app's own divider; the final 254px crop adds four source rows after
that divider without including the next row's controls.

**C. Verification.** Focused suites passed 35/35 across four files against
the final 254px crop. The final lint, both typechecks and production build
chain exited 0, and the build generated all 21 static pages. The full app
suite was not rerun for this static-only pass; its immediately previous
result was 381/381 files and 3,909/3,909 tests. At 390px the rendered gallery
image height is 1,438.55px including the pair gap, 51.55% below the original
full-screen height of 2,969.15px but 27.63px above the previous focused
gallery's 1,410.92px. The desktop List pair renders at 350x487.28px and the
phone pair at 343x477.78px. Checks at 1440, 768, 390 and 320px found zero
overflow and zero undersized targets. Dark mode selected all five correct
dark sources. Axe reported zero violations, zero incomplete checks and 22
passing rule groups on desktop light and mobile dark. The 200% root-text
checks found zero overflow, and reduced motion produced a 0s button
transition with visible content. The no-JS and keyboard walks were not
rerun, and desktop dark was not captured. Evidence is in
`forq-evidence-2026-12-18-list-pair/`.

**D. Review.** A fresh read-only reviewer returned a final PASS. Its first
review passed the split but noted a dark bottom line. It then corrected its
own composite-artifact hypothesis after pixel evidence showed that the app
divider was flush with the 250px source crop, and requested a recrop. The
final reviewer confirmed the enclosed row card in both themes, four rows
below the divider, no next-row controls and no new issue in all six final
evidence files. The four-part mental swap shows increased specificity:
unrelated imagery breaks the caption, while receipt, pantry and swap offers
remain tied to the shown mechanics. Portability as one figure is unchanged;
portability as separate pieces decreases slightly because they share one
caption. At 195px the headings, totals, actions and card silhouettes survive;
at 98px fine copy disappears. Heavy blur leaves number and button shapes but
removes food-specific detail. Only the second blur panel is blurred. Full
findings are in `forq-evidence-2026-12-18-list-pair/review.md`.

**E. Limits and boundaries.** Real devices, screen readers, browsers beyond
Chromium, desktop dark, physical motion feel, throttled Core Web Vitals,
conversion lift, analytics and public hosting remain unchecked. Everything
stays local and uncommitted on `local-improvements`; no commit, push, merge,
deploy, publish, send or routine was made. Temporary capture scripts and
diagnostics, the local server and the audit tab were closed and removed.

## 18 December 2026 (UTC): generic-shells specific-design follow-up

**A. Target and idea.** The owner invoked the specific-not-generic skill
again. This round took backlog item 9 only: the loop, FAQ, closing and
footer shells left portable by the earlier static-site passes. The hero,
focused gallery and List pair were not redesigned. Idea sentence: "This page
feels like a receipt for a real example week because each remaining section
names the actual demo meal, quantity, pantry state or checking route, and
the thing a visitor will describe is following Lemon Chicken Traybake from
plan to list to cook." The existing receipt hero remains the one signature
move; the new work extends its working rather than adding a second
interaction. The primary action remains opening the isolated demo. No
analytics exists or was approved, so no primary-action tracker was added.

**B. References inspected live.** Paprika, https://www.paprikaapp.com/,
offered the rule "put the mechanism and limits beside the promise": it names
concrete plan/list/pantry mechanics, states exact free and paid limits, and
shows cook controls as actions. NoWaste, https://www.nowasteapp.com/home/,
offered "show the food state that changes the next action": it separates
storage locations, connects stock to reminders and recipes, and shops for
what is missing. OurGroceries, https://www.ourgroceries.com/faq, offered
"answer objections with an example and the exact route": its household
example is concrete, answers link to guide routes, and export/account
answers are specific. Only those rules were adapted; no copy, screens,
prices, reviews, metrics, branding or assets were copied. Inspicado returned
HTTP 503 at 2026-12-18T12:57:21Z with Retry-After 300, so no Inspicado
material was used.

**C. Built.** The loop is now a demo docket: Lemon Chicken Traybake appears
on 2 of 7 nights, other dinner slots total 5, chicken thighs need 8, no
confirmed pantry stock is recorded, the shortfall is Buy 8, and four pantry
staples are named. A visible Demo Market receipt proof shows the actual
600 g / £4.50 line and labels it the trusted record. The gallery alt and
caption call the separate £27 figure an estimate derived from receipt
history. FAQs use native disclosures with dotted leaders and a Check route;
the price answer scopes source-and-age display to price-comparison rows,
labels typical shelf estimates as typical, and distinguishes optional
signed-in live retailer checks that read shop search pages on request with
date and source from live stock, availability and guaranteed totals. The
closing CTA is "Follow the traybake demo". Footer provenance is prominent
and the mobile links align on a wrapping `5rem` flex basis. Facts are 16px
with 800-weight values; the long confirmed-stock fact stacks below 520px.
No new font, colour, radius, shadow, media, executable script or tracker was
added.

**D. Truthfulness correction.** The first independent review returned
CHANGES NEEDED. It caught the first revision calling the derived £27 figure
a receipt price, an overbroad source/date/confidence sentence, omission of
the optional live retailer route, and the ambiguous "Other dinners" label.
The lead reproduced the actual receipt line and the current `rowEstimate`
result before editing: £4.50 for 600 g on the Demo Market receipt, and a
separate £27 receipt-history estimate for the list row. The page now shows
both facts with different labels instead of blending them. The regression
test derives both with fake time, checks the aside and alt, rejects the old
misleading strings, and restores timers in `finally`. "Other dinner slots"
removes the recipe-count ambiguity. The app's dimensional scaling validity
is not proved by this static-page test and is parked as item 10 rather than
silently declared correct.

**E. Verification.** Focused suites passed 38/38 across `intro-site-design`,
`intro-site`, `copy-claims` and `example-week`. Normal audits at 1440, 768,
390 and 320px found zero sideways overflow, zero undersized targets and zero
footer overflow. With all disclosures open at 200% root text, the same
widths plus the long-content case found zero overflow, fact overlap, footer
overflow or small targets; the footer basis change fixed a real 4px overflow
found at 320px during the audit. Final axe on the exact code reported zero
violations, zero incomplete checks and 23 passing rule groups on desktop
light and mobile dark. Skip-link focus and activation, Enter/Space on the
price disclosure, visible 2px focus outlines, reduced motion (0s button
transition), all five dark image sources, and zero executable scripts were
checked in the browser. All five evidence images decoded at their declared
dimensions in a clean tab with no diagnostics. A separate no-JS browser
profile was not run; all new content is plain HTML and native disclosures.
A full `npm run verify` was started on the final code after this note, then
stopped when the owner’s newer all-sections request superseded it. It did
not complete; the actual closeout and isolated `vercel-ignore` 8/8 result
are recorded in the unit-safe price section below. An earlier full run was
intentionally stopped after the first review because later edits made it
stale.

**F. Swap, squint and independent review.** The cold read correctly named
the product, home-cook audience, demo action and traybake arithmetic. The
offer swap breaks the loop, FAQs, closing and footer because their demo
evidence and routes disappear. A name-only swap leaves the loop and receipt
aside readable, and hero-only image/headline swaps leave lower sections
coherent in isolation; those remain honest portability limits, not a clean
sweep claim. At 195px the bold values 2 of 7, 8, None recorded, Buy 8, 600 g
and £4.50 survive, along with the specific CTA and footer provenance. Heavy
blur still removes the recipe name, exact figures, leaders and explanation.
The build ran solo with one independent read-only reviewer, not a swarm.
The reviewer passed the corrected page, then required two evidence-only
fixes: scrollbar-free measured crops and matched Before/After FAQ bounds.
The final evidence review is PASS. Full findings are in
`forq-evidence-2026-12-18-generic-shells/review1.md` and `review.md`.

**G. Deliberately skipped and parked.** App, lifecycle, paywall, logo, SEO,
swarm and routine tiers were skipped because this is a static section tweak
with no app behaviour, account, payment or new brand work. No feature was
retired. Items 10 and 11 park the app-side estimate scaling/label question
and a direct price-comparison evidence link. The raster gallery row keeps
its original app wording; it was not retouched, and the adjacent receipt
proof, alt and caption supply the distinction. Real devices, screen
readers, browsers beyond Chromium, physical motion feel, throttled Core Web
Vitals, conversion lift, analytics and public hosting remain unchecked.

**H. Files and boundaries.** Changed `forq-site/index.html`,
`forq-site/README.md`, `tests/intro-site-design.test.js`, `docs/BACKLOG.md`
and this file. Evidence is in `forq-evidence-2026-12-18-generic-shells/`.
Everything stays local and uncommitted on `local-improvements`; no commit,
push, merge, deploy, publish, send or routine was made. Owner review and
explicit approval are still required before any commit, push, deploy or
public hosting change.

## Approved feature cards, 18 December 2026

The owner approved both slices before implementation. These cards are the
cut line for this pass; automatic food-weight guesses and additional routes
remain parked.

### Card 1: unit-safe row price estimates

- **Job and evidence (proven):** a shopper with a recipe count and a weighed
  receipt must get an honest estimate or a clear manual route, not a total
  that crosses dimensions. The demo's `8` chicken thighs and `600 g` £4.50
  receipt currently produce £27 through the bare-count cap.
- **Entry and first win:** the existing Shopping List row and price field.
  Compatible rows keep their source label; an incompatible row says what is
  missing and accepts the existing price or quantity correction.
- **Happy path:** read the existing qty, price and evidence; scale only when
  the dimensions agree; otherwise show the honest unpriced state. Editing the
  existing price or qty updates the row and totals through current actions.
- **Inputs and data:** existing app state and receipt/live/observed/typical
  caches only. Positive numeric prices and compatible quantity dimensions are
  required. No new persistence, maintainer, account, integration or cost.
- **Privacy, settings and life:** no new datum, permission, tracker, payment
  or setting. Existing export and deletion routes are unchanged.
- **Conflicts and upkeep:** preserve source priority and valid counted-pack
  behavior; do not add a second resolver. Upkeep is the shared dimension guard
  and its focused regression tests.
- **Pass/fail:** the demo cannot return £27; valid weight and counted-pack
  cases keep their values; unknown rows never become NaN; manual pricing works
  in the row and in desktop/phone browser walks.
- **Parked trigger:** automatic count-to-weight conversion waits for a sourced,
  ingredient-specific table, tests and separate owner approval.
- **Appendix D:** no new analytics event or baseline is approved. Guardrails
  are false estimates, broken manual pricing and invalid totals. Proposed owner
  review: Henry, 18 January 2027, using manual evidence and support feedback.
  This is local and uncommitted, not a launched rollout.

### Card 2: direct route to existing price evidence

- **Job and evidence (proven):** a visitor reading the intro FAQ can open the
  real Shop → Prices screen and check its source-and-age claims. `PriceCompare`
  already exists; the FAQ currently has no direct route to it.
- **Entry and first win:** a specific FAQ URL using the existing demo and shop
  shortcut plus an allowlisted `view=prices`. It opens the isolated demo on the
  existing Prices view; unknown views fall back to List.
- **Happy path:** read the URL once during client boot, pass the validated view
  through the existing App → ShopTab path, and render the real evidence.
- **Inputs and data:** only `demo=1`, `shortcut=shop` and real ShopTab view
  names. No arbitrary route, new persisted data, maintainer or backend.
- **Privacy, settings and life:** no new datum, permission, tracker, payment
  or setting. The existing temporary demo session and household permissions
  remain authoritative.
- **Conflicts and upkeep:** compose with demo boot and shortcut cleanup; do not
  invent `/shop/prices`. Upkeep is keeping the view allowlist aligned with
  ShopTab.
- **Pass/fail:** focused tests cover valid and invalid views; browser walks
  follow the actual FAQ link at desktop and phone widths and see Prices.
- **Parked trigger:** other internal deep links wait for a concrete owner or
  evidence need.
- **Appendix D:** no new analytics event. Guardrails are failed navigation,
  permission bypass and demo-data leakage. Proposed owner review: Henry,
  18 January 2027. Local and uncommitted only.

## Unit-safe price estimates and direct Price evidence route, 18 December 2026

**A. Approved scope and result.** The two feature cards above are implemented without expanding into automatic food-weight guesses or new routes. Shopping rows keep the existing evidence priority, but a price is scaled only when its quantity dimension and package meaning agree. A bare recipe count can no longer be multiplied through a weighed receipt pack. Incompatible evidence stays honestly unpriced with the existing manual price field as the way forward.

**B. Pricing behavior.** `src/lib/basket-estimate.js` retains the exact receipt unit basis until final row-total rounding, rejects incompatible counted receipts before fallback, and scales only matching mass/volume dimensions. `src/data/typical-prices.js` shares `COUNT_WORDS` and `PACKAGE_ROW_UNITS`, parses retail mass/volume labels and long-form/imperial aliases, and exposes listing `countUnit`/`countKind` metadata plus `packageUnitMismatch` and package-aware `packsToBuy`. `src/lib/price-scaling.js` reuses those vocabularies and the broader `measure-parse` guards; `src/components/ShoppingListRow.jsx` displays both `count-weight` and `unit-mismatch` explanations. The reviewer’s plural counterexample is covered: bare `8` and `2 packs` against an `8 packs` listing price give £6.80 and £13.60 respectively, while a weighed bare count still fails closed.

**C. Real demo readback.** The isolated demo has 23 rows: 22 estimated and one unpriced, totalling **£32.64**. Only Chicken thighs remains unpriced with the original `count-weight` message; typing £9.50 produces **£42.14**, clears the warning and unpriced flag, and causes no horizontal overflow at phone width. Sesame seeds remains a valid `1 jar` row at £1.79 against the corrected catalogue `200 g jar`. Coconut milk’s counted `1 tin` receipt is not silently converted into a 400 ml row; it falls through to the compatible typical 400 ml tin at £0.99 rather than £1.10. That explains the £0.11 change from the older £32.75 static-site claim, now updated to £32.64 in the page alt text, README and regression expectation.

**D. Direct evidence route.** `src/lib/shop-route.js` validates only the existing demo, shop shortcut and allowlisted Shop view names. `src/App.jsx` and `src/components/ShopTab.jsx` lift the existing view state through `onViewChange`, so the intro FAQ’s `?demo=1&shortcut=shop&view=prices` link opens the real Prices evidence and Prices -> List -> Week -> List remains on List after remount. Unknown views fall back to List, unknown shortcuts invent no route, and demo-before-shortcut cleanup is unchanged. The static List captures were realigned after the total changed; full originals and crop rectangles remain documented.

**E. Focused and independent verification.** The latest focused runs passed **116/116 tests across 10 files**, including 18 tests in `tests/price-scaling.test.js` and the route/remount flows. Lint, both typechecks and the production build passed; all 21 static pages were generated. The final read-only independent reviewer returned **PASS**: 101/101 pricing probes, 8/8 route-parser checks, the £32.64 demo readback, the sesame canary and the plural reproductions. Its review modified no files and claimed no full-suite result. Final fresh-tab browser walks after the plural fix confirmed the deep link, route persistence and manual-price state; the 390px readback had a 375px document client width, 375px scroll width and no overflow. Static audits at 1440/768/390/320 light and 390 dark found zero overflow, undersized targets, executable scripts or broken images, with the correct Prices href and dark sources. Axe was **not** rerun after the latest text/asset edits, so no fresh axe pass is claimed.

**F. Full verification, honestly closed.** The final-code `npm run verify` passed lint and both typechecks, then was intentionally stopped when the owner’s newer all-sections design request superseded it. It had completed 22 of 384 test files. Three `vercel-ignore` tests failed after 32.9, 40.5 and 32.2 seconds under shared-machine load; the stopped run printed no final error summary and never reached a final suite count or build. The same untouched file then passed **8/8 in isolation**, exit 0 in 273.39 seconds, so no product regression is claimed and no test timeout was loosened. The earlier standalone production build passed all 21 pages. A complete one-worker suite remains unchecked on this exact code. The temporary wait was closed and its paused completion routine deleted; no stale wake-up remains.

**G. Deliberate limits.** Automatic count-to-weight conversion remains parked pending a sourced ingredient-specific table, tests and separate owner approval. Typical prices remain labelled estimates, not live checkout quotes. No analytics event, account, payment, permission or new persisted datum was added. Real devices, screen readers, browsers beyond Chromium, throttled Core Web Vitals, conversion lift and public hosting remain unchecked; the latest static edits also lack a fresh axe run.

**H. Files and boundaries.** Current-pass files are `src/data/typical-prices.js`, `src/lib/price-scaling.js`, `src/lib/basket-estimate.js`, `src/lib/measure-parse.js`, `src/lib/shop-route.js`, `src/components/ShoppingListRow.jsx`, `src/App.jsx`, `src/components/ShopTab.jsx`, `tests/price-scaling.test.js`, `tests/shop-route.test.js`, `tests/shop-route-flow.test.jsx`, the affected shopping/site tests, `forq-site/index.html`, `forq-site/README.md`, aligned `forq-site/assets/` captures, `docs/BACKLOG.md` and this file. Evidence is in `forq-evidence-2026-12-18-price-features/`. Everything remains local and uncommitted on `local-improvements`; no commit, push, merge, deploy, publish or external send was made.

## Full specific-design pass feature cards, 18 December 2026

The owner asked for every applicable section, deeper implementation and no stop while evidence-backed work remains. These cards are the cut line. No new analytics event, real-user datum, setting, integration, tracker, payment, permission, motion library, commit, deploy or publish is approved by this pass.

### Card 1: receipt content verification

- **Job and evidence (proven statically):** the receipt route trusts the browser-declared MIME type. OWASP’s File Upload Cheat Sheet says headers and extensions can be spoofed and signatures must be checked. The smallest safe slice is JPEG, PNG, WebP and PDF signature detection, declared/detected equality and the existing 8 MB/private-store limits.
- **Data and life:** the same receipt bytes and household permission; detected type replaces the trusted declaration in the upload row. No scanner is claimed and no new integration is added.
- **Pass/fail:** valid signatures pass; disguised or mismatched content fails before blob or audit writes; stored type is the detected type.
- **Parked trigger:** malware scanning waits for an approved scanner and cost review. **Measure:** baseline is declared-type-only acceptance; guardrails are false acceptance, valid-file rejection and duplicate uploads; review with the next upload-security change.

### Card 2: preview sign-in fails closed

- **Job and evidence (proven statically):** `AUTH_DEV_LOGIN=true` currently enables identity-only sign-in even when `NODE_ENV=production`. Vercel’s live documentation names `production`, `preview` and `development` as deployment environments.
- **Smallest slice:** one shared predicate allows the explicit flag only in local non-production or an exact Vercel `preview`; production and unknown custom deployed environments fail closed. The status route uses the same predicate.
- **Data and life:** no account, credential, role or persisted datum changes. Genuine local development and preview sign-in remain available.
- **Pass/fail:** a production matrix has no dev provider and reports `dev:false`; local development and exact preview retain it.
- **Parked trigger:** custom deployed environments need an explicit owner-reviewed mapping. **Measure:** guardrails are production identity bypass and accidental preview lockout; review on every auth-environment change.

### Card 3: one analytics contract, no new tracking

- **Job and evidence (proven statically):** the client allows `demo_adopted` but the server rejects it, potentially failing a whole batch. `list_pasted` is emitted but absent from both allowlists, so it is silently discarded.
- **Smallest slice:** server validation consumes the existing client event/property collections. The unapproved, never-active `list_pasted` emission is removed rather than activated. `demo_adopted` remains the already-intended coarse event and demo suppression remains authoritative.
- **Data and life:** no new event, property, consent change or tracker. Food names, recipe text, health values and prices stay excluded.
- **Pass/fail:** every shared event and property validates on the server; every literal client emission is allowlisted; unknown events still fail; demo events remain suppressed.
- **Parked trigger:** any genuinely new event needs separate owner approval and an Appendix D baseline. **Measure:** guardrails are rejected valid batches, silent event loss and privacy leakage; review on the next analytics-contract change.

### Card 4: cooking and demo records stay deliberate

- **Job and evidence (proven statically):** hands-free dwell calls `finish()` on the last Cook step even though the adjacent contract says completion needs a deliberate tap; that writes the diary and spends pantry. The demo tour also replaces a missing receipt total with `checked.length * 1.5`, an invented amount.
- **Smallest slice:** dwell on the last step stops hands-free mode and announces that the cook must tap `Finish & log meal`. The demo’s record step asks for an explicit example receipt total and stays put with an honest message when it is missing or invalid.
- **Data and life:** no automatic cook writes and no invented receipt amount. The total is entered only inside the isolated demo; real-kitchen data and analytics are untouched.
- **Pass/fail:** fake timers advance through every step without logging; the deliberate tap still logs once. A blank demo total cannot advance or write; a valid explicit total records that exact amount.
- **Parked trigger:** automatic receipt-total capture waits for real receipt evidence and a separate feature card. **Measure:** guardrails are unconfirmed pantry/diary writes, duplicate completion and invented totals; review on the next Cook or demo-flow change.

### Card 5: readable, recoverable notices

- **Job and evidence (proven statically):** the global notice vanishes after 2.2 seconds with no dismiss or pause; `UndoNotice` also lacks pause and dismiss. W3C WCAG 2.2 SC 4.1.3 requires programmatic status messages without focus theft, and SC 2.2.1 requires timing control where the limit is not excepted.
- **Smallest slice:** one shared toast with an 8-second reading window, hover/focus pause, keyboard-visible dismiss, undo where already supplied, polite status semantics and persistent-error support. Existing inline errors stay inline; no error is moved into a transient toast.
- **Data and life:** no new setting or persisted datum. Notices never steal focus and reduced motion shows the final state without travel.
- **Pass/fail:** fake timers prove pause/resume/dismiss/undo and persistent errors; keyboard and phone browser walks prove focus, target size and no overflow.
- **Parked trigger:** a user-configurable timing setting waits for evidence that the shared pause/dismiss route is insufficient. **Measure:** guardrails are missed undo, focus theft and unreadable messages; review after the next notice-surface change.

### Card 6: motion technical floor

- **Job and evidence (proven statically):** meters, bars and live-price progress animate width/height; the scanline animates `top`; sheet enter/exit both use 200ms; favourite animations are omitted from the reduced-motion override. No new engine is justified.
- **Smallest slice:** data reads update without layout-property animation, the scanline becomes a static scanning cue with real progress words, sheet exit uses 70% of enter time through shared constants, and reduced motion covers every favourite/scanline/toast move.
- **Data and life:** no new dependency, setting or datum. Drag velocity and haptics are not guessed: they remain parked pending real-device evidence and an inventory/off-switch decision.
- **Pass/fail:** source checks reject width/height/top animation and `transition: all`; focused interaction tests and real-browser reduced-motion walks cover sheets, notices, meters and favourites.
- **Parked trigger:** velocity-linked release and browser haptics need target-device measurements, a named inventory and explicit approval. **Measure:** guardrails are layout shift, reduced-motion leaks and interrupted controls; review on the next shared-motion change.

### Card 7: one existing brand master

- **Job and evidence (proven visually):** the app header, app metadata and PWA icons use the green ribbon mark, while the static site header, favicon, touch icons and social image use a different speech-bubble mark.
- **Smallest slice:** reuse the existing `public/logo.svg` artwork for the static site icon and regenerate its 192/512px icons and 1200×630 social image. No new mark, font, colour system or brand direction is invented.
- **Data and life:** local static assets only; no external asset request or tracker.
- **Pass/fail:** source and pixel-dimension checks prove one master and valid PNGs; desktop/phone light/dark screenshots and a 64px icon readback are inspected.
- **Parked trigger:** a new logo waits for a separate owner-approved brand brief and Appendix E handover. **Measure:** guardrails are mismatched marks, broken assets and small-size illegibility; review on the next brand-asset change.

## 19 December 2026 (UTC): the populated pantry survives 200% text

**A. Context.** The full-design pass's pantry audit failed at 412px with
200% root text: 12 clipped nodes — the waste-row risk label and reason
ran past their button, the use-by bucket date line collapsed to 0px, and
PantryRow freshness/uncertainty lines overflowed 40-53px columns — plus an
axe `aria-prohibited-attr` on the category chips (aria-label with no role).
A probe found the same bucket collapse at 320px normal text (0px text,
4px glyph). Root cause: shrink-0 action columns and rem-doubled gaps
crush `min-w-0 flex-1` text columns once text doubles.

**B. Change.** The repo's own reviewed patterns, not a new system:
`flex-wrap` plus a small rem `basis` on text columns (`basis-24` on
PantryRow/PantryChecks, `basis-12` on the bucket row) so normal text never
wraps — 390px and 320px stay pixel-identical — while at 200% the action
columns drop to a second line instead of crushing the text;
`[overflow-wrap:anywhere]` on the freshness, uncertainty, reason and date
lines (the WeekStatus/ShoppingListRow rule, with its comment); `flex-wrap`
on the waste-row header so the shrink-0 "Watch →" label takes its own
line; `role="group"` on both chip rows (locations gained its label).

**C. Verification.** Official pantry audit rerun on the production build:
exit 0, both scenarios passed, 0 axe violations, 0 clipped nodes, no page
overflow, `aria-prohibited-attr` gone; 390px/100% layout measured
pixel-identical to before; 320px/100% bucket row repaired. Focused Vitest
15 files 118/118 including new `tests/pantry-large-text.test.jsx` (6/6:
source lock-in plus rendered labelled groups), ESLint clean on changed
files, both typechecks, build 21/21 pages. Screenshot inspected at 200%
(`forq-evidence-2026-12-19-pantry-large-text/`). Parked as backlog item 12:
320px+200% residuals (ticket-row ~2px, analytics grid, Tonight crush, page
overflow 332>320) need a design decision because their fixes change
currently-passing layouts. Inspicado remained offline (bot-traffic page);
access limit recorded, no external coverage claimed.

## 19 December 2026 (UTC): shopping-list reorder keeps every row movable

**A. Context and idea.** The small-fix route stayed solo: one callback and one
existing journey, with the repository tests as referee. The list should feel
like a walking order the shopper can correct, because each row moves one
visible place and the keyboard focus returns to that row. No new signature
move, visual direction, feature, datum or setting was introduced.

**B. Proven defect and smallest change.** `ShopTab.jsx` supplied
`items[index + 2]?.id || null` as the Move down target. `moveBefore` requires a
real target, so the penultimate row's action was a no-op. The callback keeps
the existing target whenever a second following row exists. Only at that
penultimate boundary does it move the next row before the current row through
the existing `moveListItem` action. This preserves the current menu, drag
behavior, state shape, normal layout and every non-boundary global order, while
making the penultimate row move exactly one place; the last row still has no
Move down action. The new regression failed before the edit with the order
unchanged, then passed after it.

**C. References and boundaries.** Inspicado returned HTTP 503 with its
bot-traffic notice, so no Inspicado coverage is claimed. Direct official pages
read were AnyList's item-reorder help, Paprika's aisle-reorder help, Mealie's
Shopping Lists documentation and Bring!'s Items & Lists help. They show
different reorder models, including Bring!'s explicit lack of individual-item
reordering; only the general need for a working, accessible correction route
was adapted. No competitor UI, copy, assets or branding was copied. Full
links and excerpts are in `forq-evidence-2026-12-19-reorder/round.md`.

**D. Verification.** Focused `shopping-flows` passed 31/31; the related five
files passed 96/96. An exhaustive mixed-aisle simulation preserved 10,080
non-boundary global orders and passed 5,040 penultimate interleavings without
losing a row. ESLint on the changed source and test, both typechecks,
`git diff --check`, and the production build (21/21 pages) passed. Isolated
production-browser walks at 390×844 and 1280×900 changed the four-row order as
expected, returned focus to `Actions for Yogurt`, and found no horizontal
overflow, page errors or console errors. Axe reported zero violations and zero
incomplete at both widths. All four before/after screenshots were inspected;
the intended row order is the only visible change. Evidence and the JSON
readback are in `forq-evidence-2026-12-19-reorder/`.

**E. Unchecked and next.** The complete suite was not run this round. Real
screen readers, physical devices, other browsers and motion feel remain
unchecked; no motion or lifecycle behavior changed. Backlog item 12 (320px plus
200% text residuals) stays parked for Henry's design decision, and item 6
(shop-check/list-total error and empty states) remains open. Everything is
local and uncommitted; no external service or routine was changed.

## 19 December 2026 (UTC): the till never turns an unknown total into a recorded zero

**A. Context and idea.** The small-fix route stayed solo on the existing Finish
shop sheet. The till should feel like a receipt being checked because the
shopper explicitly confirms the amount, and the thing they can trust is that an
unknown price never becomes a recorded £0. No new signature move, visual system,
datum, setting, analytics event or integration was introduced.

**B. Proven defect and smallest change.** A checked unpriced row made
`checkedTotalOf` zero, so **Total paid** started blank. The old button called
`app.recordShop` and `onDone` unconditionally; `buildShopRecord` converted the
blank value with `Number(total) || 0`, recording £0. A zero-ticked trip also
closed through the button although the store action returned no-op. The new
regression failed 3/3 before the edit. `FinishShop` now guards no ticked rows,
blank totals and negative/non-finite totals with an inline `role="alert"`;
editing preserves the value and clears the stale alert. Only a valid numeric
total reaches the existing record action, and an explicit £0 remains valid.

**C. References and boundaries.** Inspicado returned HTTP 503 with its
bot-traffic notice, so no screens or coverage are claimed. Direct public pages
read were AnyList's item-price overview and price-entry/running-total help,
Mealie's features document, Paprika's grocery-list sync recovery article,
Bring!'s Items & Lists help (which says description prices are not totaled), and
Listonic's grocery cost calculator (user-entered prices and checked/remaining
totals). AnyList's two additional running-total articles were opened but repeat
snapshots returned unchanged diffs, so no extra wording is claimed. Discovery
also covered Out of Milk; snippets were not treated as evidence. Coverage is not
exhaustive and no competitor UI, copy, assets or branding was copied. Full links
and access limits are in `forq-evidence-2026-12-19-finish-total/round.md`.

**D. Verification.** The new file passed 3/3 after the fix; the related six-file
run passed 61/61. Focused ESLint on the changed source and test exited 0 with no
diagnostics, normal and strict TypeScript exited 0, `git diff --check` passed,
and the production build completed TypeScript and 21/21 static pages. Fresh
production-browser walks at 390×844 and 1280×900 confirmed the blank and
negative alerts, preserved input, correction to £4.25, a detached dialog and
£4.25 in recorded history, with no horizontal overflow, page errors or console
errors. Final error/success captures were inspected. Axe reported one serious
`color-contrast` violation at both widths on the existing checked-row
`opacity-45` name behind the sheet, not on the new alert. That row was not
edited and its emphasis is parked as item 13 for a design/a11y decision; the
browser script therefore exits 1 on its axe assertion and no zero-violation
claim is made. Evidence and the reusable script are in
`forq-evidence-2026-12-19-finish-total/` and `finish-shop-check.mjs`.

**E. Unchecked and next.** The complete suite was not run. Real screen readers,
physical devices, other browsers and motion feel remain unchecked; no motion or
lifecycle behavior changed. The zero-ticked guard has component coverage but was
not separately walked in the production browser. Item 6 remains open for
live-price offline/error states and sticky-total empty/partial-price wording;
item 12 stays parked, and item 13 records the contrast decision. Everything is
local and uncommitted; no external service or routine was changed.

## 19 December 2026 (UTC): live-price connection and error states

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build/state guidance and step 15. The panel
should feel like a careful shop assistant because it says when a lookup cannot
run, what remains on the device and how to recover. The interrupted pass had
already edited `ListTotalBar` and added its three tests; those edits were
preserved and verified, not rewritten. No new signature move, visual system,
datum, setting, analytics event, integration or routine was introduced. The swap
check found no new generic section to remove.

**B. Proven gap and smallest change.** `LivePriceCheck` disabled its button while
offline but still showed the online “Checks every item” empty prompt. A whole-run
failure was plain text with no alert semantics. The component now derives a
connection note for no-connection and explicit offline-mode states, keeps the
online empty prompt unchanged otherwise, labels saved results when present, and
uses the correct recovery action: reconnect after a lost connection, or turn off
offline mode when that setting is the cause. The existing error paragraph now has
`role="alert"`; retry remains available. Fetching, cache contents, list state and
recorded prices are unchanged. The component remains at 499 lines.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime both
returned HTTP 503 with the heavy-bot-traffic notice, so no Inspicado screens or
coverage are claimed. Official pages actually read were AnyList's
https://help.anylist.com/articles/enter-item-prices/ and
https://help.anylist.com/articles/running-total-display-options/, Listonic's
https://listonic.com/features/total-cost, Mealie's
https://mealie.io/documentation/getting-started/features/, Bring's
https://www.getbring.com/help-center-main-categories/items-lists, Paprika's
https://paprikaapp.zendesk.com/hc/en-us/articles/360011597574-My-grocery-lists-are-syncing-very-slowly
and List Owl's https://listowl.app/en. They support explicit prices, separate
checked/remaining totals, offline continuity and visible recovery; only those
general patterns were adapted. Search snippets were discovery data, not proof.
Coverage is not exhaustive and no competitor UI, copy, assets or branding was
copied. Full notes are in `forq-evidence-2026-12-19-live-price-states/round.md`.

**D. Verification.** The three new regressions failed before the fix and pass
after it. The related 11-file run passed **102/102**; after the final
offline-action wording correction, the focused three-file run passed **15/15**.
Final focused ESLint and strict TypeScript exited 0, and the final production
build completed normal TypeScript and **21/21** static pages. `git diff --check`
passed. Fresh isolated production-browser walks at **390×844** and **1280×900**
used real onboarding and Guidance → Tools → Add tools, with the price endpoint
mocked to return 503. They confirmed the no-connection copy, disabled button,
alert text, enabled retry, no horizontal overflow and no page errors; the only
console error was the intentional 503. All four final offline/error captures were
opened and inspected. The explicit offline-mode recovery wording has component
coverage but was not separately walked in the browser. Evidence and the reusable
script are in `forq-evidence-2026-12-19-live-price-states/` and
`live-price-check.mjs`.

**E. Failed and unchecked.** The complete suite was not run. Axe, real screen
readers, physical devices, other browsers and motion feel were not checked. The
invariant suite still fails two checks: `ShopTab` is **504 lines** by its counter,
and there are **38 live regions against the documented 36 ceiling**. The line
overflow and **37** regions predated this round; the new error alert adds one.
Item 14 parks the refactor/policy review rather than silently raising the ceiling
or deleting unrelated work. Item 6 is closed; item 13 remains the next design
decision and item 12 stays parked. Everything is local and uncommitted; no
external service or routine was changed.

## 19 December 2026 (UTC): invalid prices never reach the basket

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build/state guidance and step 15. The shop
form should feel like a careful till receipt because it refuses a negative amount,
keeps the shopper's typed value visible for correction, and never lets an invalid
edit change the basket. No new signature move, visual system, datum, setting,
analytics event, integration or routine was introduced. Existing uncommitted work
was preserved.

**B. Proven defect and smallest change.** AddItem saved `-2`, and editing a row
changed its saved price from `1.25` to `-2`; the corrected regressions failed 2/3
before the fix. `priceInputError` now treats blank as unpriced and requires every
entered value to be finite and at least zero. AddItem guards `onAdd`; the row keeps
a local draft and guards `updateListItem`, so an invalid edit cannot change saved
state or the total. Both fields expose `aria-invalid` and share `FormError` with
`role="alert"`; editing clears the stale error and a valid correction commits.
Blank and explicit zero remain valid. FinishShop's existing alert moved to the
shared component without adding a live region. The first visual pass then proved
that `3.75` was clipped to `.75`, so only the normal row price field widened from
`w-14` to `w-20`.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the heavy-bot-traffic notice, so no Inspicado screens or coverage are
claimed. Official pages actually read were AnyList's
https://help.anylist.com/articles/getting-started/,
https://help.anylist.com/articles/enter-item-prices/ and
https://help.anylist.com/articles/running-total-display-options/, Listonic's
https://listonic.com/features and https://listonic.com/features/total-cost,
ReciMe's https://recime.app/help/en/articles/16546825-how-to-use-groceries,
Grocy's https://grocy.info/, Bring's
https://www.getbring.com/help-center-main-categories/items-lists, Paprika's
https://paprikaapp.zendesk.com/hc/en-us/articles/360011597574-My-grocery-lists-are-syncing-very-slowly
and Mealie's https://mealie.io/documentation/getting-started/features/. Mealime
support failed with `ERR_SSL_PROTOCOL_ERROR`. The usable patterns were explicit
shopper-entered prices, separate checked/remaining totals, recipe/aisle grouping,
honest stock uncertainty and visible recovery. Discovery also covered Crouton,
SuperCook, Mealime and adjacent list apps; snippets were not evidence. Coverage is
not exhaustive and no competitor UI, copy, assets, branding or wording was copied.
Full notes are in `forq-evidence-2026-12-19-price-validation/round.md`.

**D. Verification.** The new file passes **3/3** after the fix. The final correctly
rooted focused run passed **15 files and 147/147 tests**, including the earlier
live-price panel. Focused ESLint and strict TypeScript exited 0; the final
production build completed normal TypeScript and **21/21** static pages.
`git diff --check` and the browser script's syntax check passed. Fresh isolated
production-browser walks at **390×844** and **1280×900** confirmed that invalid
AddItem input creates no row, an invalid row edit preserves `-3` and the exact
£2.50 saved total, and correction commits £3.75 with the complete value visible.
Axe reported **0 violations and 0 incomplete** at both widths, with no horizontal
overflow, page errors or console errors. All six final error/success captures were
opened and inspected after the capture framing and field width were corrected.
Evidence and the reusable script are in
`forq-evidence-2026-12-19-price-validation/` and `price-validation-check.mjs`.

**E. Failed and unchecked.** The correctly rooted invariant suite remains **3/5**:
`ShopTab` is **504 lines**, and there are **38 live regions against 36**. Those are
the known item-14 baseline failures; the shared alert refactor added no region and
no ceiling was raised. The complete suite, real screen readers, physical devices,
other browsers, 320px layouts, 200% text and a separate keyboard-only walk were not
run. Motion feel was not separately assessed; no motion behavior changed. Item 13
remains the next design decision, item 12 stays parked, and item 14 records the
invariant review. Everything is local and uncommitted; no external service or
routine was changed.

## 19 December 2026 (UTC): price errors stay attached to their fields

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo. AddItem and ShoppingListRow should carry their correction notes with the
amount, so a shopper using assistive technology can return to the field and hear
why it is invalid. No new signature move, visual system, datum, setting, analytics
event, integration or routine was introduced. Existing uncommitted work was preserved.

**B. Proven gap and smallest change.** The new assertions failed 2/3 before the fix:
both alerts had no ID and neither input had `aria-describedby`. `FormError` now takes
an optional `id`; `NumberField` takes an optional `errorId` and applies it only while
invalid. AddItem and each row generate stable IDs with `useId`, and the row input uses
the same association directly. Editing or correcting clears the relationship with the
alert. No saved-price behavior, visual treatment or live-region count changed. Other
NumberField callers and FinishShop were left unchanged.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned HTTP
503 with the heavy-bot-traffic notice, so no Inspicado screens or coverage are claimed.
Official pages actually read were AnyList's
https://help.anylist.com/articles/getting-started/, Listonic's
https://listonic.com/features/total-cost, Mealie's
https://mealie.io/documentation/getting-started/features/, Grocy's https://grocy.info/,
Bring's https://www.getbring.com/help-center-main-categories/items-lists and W3C's
https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html. Listonic, Bring and
W3C reported font/cache limits; the W3C snapshot was truncated. Discovery also covered
Tandoor/Recime and adjacent apps, but snippets were not evidence. The adapted pattern
is an explicit amount-to-explanation relationship, not competitor branding, copy or
assets. Coverage is not exhaustive. Full notes are in
`forq-evidence-2026-12-19-price-error-associations/round.md`.

**D. Verification.** The focused after-fix run passed **3 files and 13/13 tests**;
the related run passed **10 files and 136/136 tests**. Focused ESLint exited 0 after
supplying the repository module path, and both normal and strict TypeScript exited 0.
The production build completed normal TypeScript and **21/21** static pages;
`git diff --check` passed. Fresh isolated production-browser walks at **390x844** and
**1280x900** confirmed matching alert/input IDs, preserved `-2` and `-3`, no row for
the invalid add, an unchanged **£2.50** total after the invalid row edit, correction
to **£3.75**, and removed associations after correction. Axe reported **0 violations
and 0 incomplete** at both widths, with no overflow, page errors or console errors.
All six final captures were opened and inspected. Evidence and the reusable script are
in `forq-evidence-2026-12-19-price-error-associations/` and
`price-error-associations-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** The invariant suite remains **3/5** with only the known
`ShopTab` **504-line** and **38-against-36 live-region** failures; no ceiling was raised
and no live region was added. The complete suite, real screen readers, physical devices,
other browsers, 320px layouts, 200% text and a separate keyboard-only walk were not run.
Motion feel was not separately assessed; no motion behavior changed. Item 15 records
FinishShop's separate total-error association follow-up, with its no-ticked-rows message
kept distinct from field validation. Item 13 remains the next design decision, item 12
stays parked, and item 14 records the invariant review. Everything is local and
uncommitted; no external service or routine was changed.

## 19 December 2026 (UTC): Finish shop keeps total errors with the amount

**A. Context and idea.** The small-fix route from local skill revision 34 stayed solo.
The till should keep its correction beside the amount like a receipt annotation, so a
shopper using assistive technology can find out why the shop was not recorded. No new
signature move, visual system, datum, setting, analytics event, integration or routine was
introduced. Existing uncommitted work was preserved, and no asynchronous loading state was
added because this change introduces no asynchronous work.

**B. Proven gap and smallest change.** The new association regression failed before the
fix because the total alert had an empty ID; the focused file then passed 5/5 after the
fix. FinishShop now records whether an error belongs to the form or to Total paid. Blank
and invalid total errors use a stable `useId`; the existing `NumberField` receives
`invalid` and `errorId`, and `FormError` receives the same ID. This produces matching
`aria-describedby` and `aria-invalid="true"` only while the field error exists. Editing
clears the error and relationship. The no-ticked-rows alert remains form-level: it has no
association with Total paid and does not mark the amount invalid. Saved-total validation,
pantry behavior, visual treatment, shared primitives and live-region count are unchanged.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned HTTP 503
with the heavy-bot-traffic notice, so no Inspicado screens or coverage are claimed. Public
pages actually read were AnyList's
https://help.anylist.com/articles/enter-item-prices/, Listonic's
https://listonic.com/features/total-cost, Bring's
https://www.getbring.com/help-center-main-categories/items-lists, Mealie's
https://mealie.io/documentation/getting-started/features/, Grocy's https://grocy.info/ and
W3C's https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21.html. W3C's example explicitly
connects error text with `aria-describedby` and marks the field `aria-invalid`; that
relationship is the only pattern adapted here. Font/cache limits were recorded where they
occurred. Discovery covered adjacent apps, but snippets were not evidence, no complete
competitor flow is claimed, coverage is not exhaustive, and no branding, assets or wording
was copied. Full notes are in `forq-evidence-2026-12-19-finish-shop-associations/round.md`.

**D. Verification.** The related six-file run passed **65/65 tests**. Focused ESLint exited
0 from the repository root; normal and strict TypeScript both exited 0. The production
build completed TypeScript and **21/21** static pages, and `git diff --check` passed.
Correctly rooted invariants remain **3/5**, with only the known `ShopTab` **504-line** and
**38-against-36 live-region** failures; no region or ceiling changed. Fresh isolated
production-browser walks at **390x844** and **1280x900** exercised the real zero-ticked
primary action, blank total, `-2`, correction to **£4.25**, and recorded history. Alert and
input IDs matched for both total errors, input was preserved, editing cleared the
relationship, the zero-ticked alert left Total paid untouched, and there was no overflow,
page error or console error. Sheet axe reported **0 violations and 0 incomplete** at both
widths. All eight final captures were inspected. Evidence and the reusable script are in
`forq-evidence-2026-12-19-finish-shop-associations/` and
`finish-shop-association-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** Full-page axe still reports parked item 13's existing ticked
row name at **2.99:1** (`opacity-45`), not the new sheet alert. Phone also returns one
incomplete contrast check for the existing `.opacity-70` `1/1 ticked` hint, so no
full-page zero-axe claim is made. The complete suite, real screen readers, physical
devices, other browsers, dark appearance, 320px layouts, 200% text and a separate
keyboard-only walk were not run. Motion feel was not separately assessed; no motion changed.
Item 13 remains the next design decision for Henry, items 12 and 14 stay parked, and item
15 is closed. Everything is local and uncommitted; no external service or routine changed.

## 19 December 2026 (UTC): Checked shopping rows stay readable

**A. Context and idea.** The small-fix route from local skill revision 34 stayed solo.
A ticked grocery row should feel like a line crossed off a paper list, not a line erased
until it cannot be read. The idea sentence is: the list keeps the shopper's place like a
paper receipt because the tick and strike-through remain visible while the item name stays
legible. Item 13 was promoted only because the skill's Floor and W3C SC 1.4.3 make the
measured contrast failure a defect repair, not a request for a new emphasis direction.
No new signature move, token, layout, datum, setting, analytics event, integration or routine
was introduced, and earlier uncommitted work was preserved.

**B. Proven gap and smallest change.** The existing checked-name regression gained two
assertions: no `opacity-45`, and the existing `var(--muted)` color token. It failed before
the component edit with **1 failed, 6 passed (7 total)** because `opacity-45` was still
present, then passed **7/7** after it. `ShoppingListRow` now keeps `line-through` and the
existing tick button but applies `var(--muted)` only when checked instead of fading the
whole name. Unchecked rows, row content, price editing, saved state, pantry behavior and
live-region count are unchanged. The old browser measurement was **2.99:1** (`#959596` on
`#ffffff`); calculated token contrasts are **8.37:1** for `#4d4d55` on white and **8.49:1**
for `#b2b2ba` on `#17171a`. These calculations supplement, rather than replace, axe.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned HTTP 503
with the temporary heavy-bot-traffic notice, so no Inspicado screens, flows or coverage are
claimed. Official pages actually read were AnyList's
https://help.anylist.com/articles/getting-started/ (crossed-off items and optional hiding)
and https://help.anylist.com/articles/enter-item-prices/, Listonic's
https://listonic.com/features/total-cost (checked and remaining totals), Bring's
https://www.getbring.com/help-center-main-categories/items-lists, Paprika's
https://www.paprikaapp.com/, Mealie's
https://mealie.io/documentation/getting-started/features/, Grocy's https://grocy.info/, and
W3C's https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html. W3C states 4.5:1
for normal text and 3:1 for large text, with limited incidental/inactive exceptions; this
15px bold item name is meaningful text, not decoration. Competitor pages supplied patterns
only, not contrast proof or permission to copy branding, assets or wording. Public documentation
was available, but no authenticated complete competitor flow is claimed and coverage is not
exhaustive. Discovery search snippets were treated as untrusted leads, not evidence.

**D. Verification.** The related **9-file, 77/77-test** run passed, including the focused
legibility, price-validation, shopping-flow, kitchen, bulk-undo, attribution, smart-flow,
total-bar and finish-shop coverage. Focused ESLint exited 0 from the repository root; normal
and strict TypeScript both exited 0. The production build compiled successfully, finished
TypeScript and generated **21/21 static pages**. `git diff --check` and the browser script's
`node --check` passed. Correctly rooted invariants remain **3/5**, with only the known item-14
`ShopTab` **504-line** and **38-against-36 live-region** failures; this round added neither.
Fresh isolated production-browser walks at **390x844** and **1280x900**, in both light and
dark, all passed. The checked name had opacity **1**, retained `line-through`, and measured
`rgb(77, 77, 85)` on `rgb(255, 255, 255)` in light and `rgb(178, 178, 186)` on
`rgb(23, 23, 26)` in dark. Full-page axe reported **0 violations and 0 incomplete** in all
four scenarios (22 or 23 passing rule groups). Tick/untick preserved the entered **£2.50**,
document scroll width equaled client width, and no page or console errors occurred. All four
final captures and both light quarter-width squint captures were opened and inspected. Evidence
and the reusable script are in `forq-evidence-2026-12-19-checked-row-contrast/` and
`checked-row-contrast-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** An initial development-server browser attempt was discarded as
verification because Next's development overlay/HMR blocked input; the fresh production run
above is the evidence. The complete test suite, real screen readers, physical devices, other
browsers, 320px layouts, 200% text and a separate keyboard-only walk were not run. Motion feel
and haptics were not separately assessed; neither changed. No real screen-reader announcement
is claimed from DOM or axe results. Item 12, the 320px/200% pantry residuals, is the next
parked design decision; item 14's invariant refactor/policy review remains parked. Everything
is local and uncommitted; no deploy, push, publish, Notion write, external send or routine
change occurred.

## 19 December 2026 (UTC): minimum-stock rows reach the bulk shopping action

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build/state guidance and step 15. The
pantry should feel like a kitchen shelf being checked before a shop, because a
row below its own “always keep” minimum can be sent to the list with the same
explicit action as a manually flagged row. No new signature move, visual
system, datum, setting, analytics event, integration or routine was introduced.
Existing uncommitted work was preserved.

**B. Proven gap and smallest change.** `runningLow()` already included both the
manual flag and a breached minimum, and Home used it, but `PantryView`'s bulk
button filtered only `p.low`. The new regression set Eggs to 4 with a minimum
of 6 through the real correction sheet; it failed before the edit because the
button was absent, then passed after it. The component now derives `lowItems`
once with `runningLow(app.pantry)` and uses that collection for visibility,
the count and `addToList`. Recipe coverage, filter semantics, saved data and
other low-stock readers were deliberately not changed.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the heavy-bot-traffic notice, so no Inspicado screens or coverage
are claimed. Official pages actually read were Grocy's https://grocy.info/ and
https://github.com/grocy/grocy-docs/blob/master/tutorials/food.md, Mealie's
https://mealie.io/documentation/getting-started/features/, Paprika's
https://www.paprikaapp.com/, NoWaste's https://www.nowasteapp.com/home/, OLIO's
https://olioapp.com/en/, AnyList's https://help.anylist.com/articles/getting-started/
and Bring's https://www.getbring.com/help-center-main-categories/items-lists.
Grocy explicitly describes below-minimum stock as food that needs buying; the
other pages supplied adjacent inventory, expiry, list and waste context only.
Public documentation and marketing pages were available, but no authenticated
complete competitor flow is claimed and coverage is not exhaustive. Search
snippets were discovery leads, not evidence; no branding, assets or wording was
copied. Full notes are in `forq-evidence-2026-12-19-min-stock-bulk/round.md`.

**D. Verification.** The related **6-file, 84/84-test** run passed, including
the new real-flow regression, kitchen, corrections, pantry large-text,
pantry-intelligence and Autopilot coverage. Focused ESLint exited 0 from the
repository root; normal and strict TypeScript both exited 0. The production
build compiled successfully, finished TypeScript and generated **21/21 static
pages**. `git diff --check` passed. Correctly rooted invariants remain **3/5**
with only item 14's known `ShopTab` **504-line** and **38-against-36
live-region** failures; accessibility **13/13** and typography **9/9** passed.
Fresh isolated production-browser walks at **390x844** and **1280x900** opened
Add details, set the minimum through the correction sheet, used the bulk
action, waited for the sheet to detach and found the actual `Tick Eggs` control
on Shop. Both scenarios reported no horizontal overflow, page errors or console
errors, and all four final captures were opened and inspected. Axe reported
**0 violations** but **2 incomplete rule groups**: `aria-prohibited-attr` on the
existing PantryAddForm Stock confidence, Amount confidence and Category chip
groups, and `color-contrast` on existing controls/headings. These are recorded
under item 4, not represented as a clean axe pass. Evidence and the reusable
script are in `forq-evidence-2026-12-19-min-stock-bulk/` and
`min-stock-bulk-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** Earlier browser-script attempts were discarded as
verification because selectors missed the collapsed Add details disclosure and
then checked for Eggs before the sheet had detached; the final production run
above corrected both test issues without changing product code for them. The
complete test suite, real screen readers, physical devices, other browsers,
dark appearance, 320px layouts, 200% text and a separate keyboard-only walk were
not run. Item 4 now carries the add-form accessibility follow-up; item 12 is
the next parked design decision and item 14 remains parked. Changed files are
`src/components/PantryView.jsx`, `tests/kitchen-flows.test.jsx`,
`docs/BACKLOG.md` and this file. Everything is local and uncommitted; no deploy,
push, publish, Notion write, external send or routine change occurred.

## 19 December 2026 (UTC): pantry add-form choices have valid group semantics

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
add form should feel like a labelled kitchen checklist because each confidence
and category row is announced as a named group while the shopper's typed item
stays put. No new signature move, visual system, datum, setting, analytics event,
integration or routine was introduced. Existing uncommitted work was preserved.

**B. Proven gap and smallest change.** The new real-flow regression failed before
the component edit with **1 failed, 15 passed** because no accessible group named
Stock confidence existed; it passes **16/16** after the edit. `PantryAddForm` now
adds `role="group"` to the existing Stock confidence, Amount confidence and
Category rows, retaining their labels and chips. No layout, draft, saved-data,
state or live-region behavior changed. The regression also selects chips and
checks that the entered Cheddar name survives.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the temporary heavy-bot-traffic notice, so no Inspicado screens,
flows or coverage are claimed. Official pages actually read were AnyList's
https://www.anylist.com/features and
https://help.anylist.com/articles/getting-started/, Listonic's
https://listonic.com/features/products-by-categories and
https://listonic.com/features/total-cost, Bring's
https://www.getbring.com/help-center-main-categories/items-lists, Paprika's
https://www.paprikaapp.com/, Mealie's
https://mealie.io/documentation/getting-started/features/, Grocy's
https://grocy.info/, NoWaste's https://www.nowasteapp.com/home/, OLIO's
https://olioapp.com/en/, W3C's https://w3c.github.io/html-aria/ and the W3C
WAI-ARIA 1.2 generic and group role sections at
https://www.w3.org/TR/wai-aria-1.2/#generic and
https://www.w3.org/TR/wai-aria-1.2/#group. W3C describes generic as a nameless
container for which aria-label and aria-labelledby are prohibited, while group
supports naming from the author. AnyList, Listonic and Bring supplied category
and list context; Paprika, Mealie, Grocy, NoWaste and OLIO supplied adjacent
recipe, pantry, minimum-stock and waste context. Only the group semantics were
adapted; no branding, assets or wording was copied. Public pages and documentation
were available, but no authenticated complete competitor flow is claimed and
coverage is not exhaustive. Search snippets were discovery leads, not evidence.

**D. Verification.** The focused kitchen file passed **16/16**, and the related
six-file run passed **51/51**, totaling **67/67 tests** across seven files.
Focused ESLint exited 0; normal and strict TypeScript both exited 0. The
production build compiled successfully, finished TypeScript and generated
**21/21 pages**. `git diff --check` passed. Correctly rooted invariants remain
**3/5**, with only item 14's known `ShopTab` **504-line** and **38-against-36
live-region** failures; this round added neither. Fresh isolated production
walks at **390x844** and **1280x900** found one named group for each row,
keyboard-operated chip selection, the preserved Cheddar draft and the Cheddar
added success message. Focused axe inside Add details reported **0 violations,
0 incomplete and 17 passing rule groups** at both widths. Document scroll width
equaled client width, and no page or console errors occurred. Both final captures
were opened and inspected. Evidence and the reusable script are in
`forq-evidence-2026-12-19-pantry-add-form-groups/` and
`pantry-add-form-groups-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** The first test setup used an unavailable
`fireEvent.toggle` helper and was discarded; after correcting the disclosure
event, the pre-fix run failed for the intended missing-group reason. Two npm
wrapper attempts also failed because this checkout has no local `.bin` links, so
the final checks invoked the installed package binaries directly with Node.
The complete test suite, real screen readers, physical devices, other browsers,
dark appearance, 320px layouts, 200% text and a separate full keyboard-only walk
were not run. Keyboard chip selection and a reduced-motion browser context were
checked, but no real screen-reader announcement or motion feel is claimed. Item
4 remains open for its other surfaces and contrast review; item 12 is the next
parked design decision and item 14 remains parked. Changed files are
`src/components/PantryAddForm.jsx`, `tests/kitchen-flows.test.jsx`,
`docs/BACKLOG.md` and this file. Everything is local and uncommitted; no deploy,
push, publish, Notion write, external send or routine change occurred.

## 19 December 2026 (UTC): Due soon staples use shared icon semantics

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
shopping suggestion should feel like a kitchen list written from the household's
own repeat purchases, because the food name and its rhythm matter while the
icon stays quiet. No new signature move, visual system, datum, setting,
analytics event, integration or routine was introduced. Existing uncommitted
work was preserved.

**B. Proven gap and smallest change.** `StaplesSection` rendered
`{staple.emoji}` directly inside the Due soon button, unlike the rest of the
app's food rows, which use the shared `Glyph` stroke-icon system. The new
focused regression failed before the component edit with **1 failed, 1 passed**
because the button text contained the raw milk emoji character; it passes **2/2** after
the edit. The component now renders `Glyph` with the existing emoji key and food
name at 14px. `Glyph` already supplies `aria-hidden="true"`, so the decorative
icon is not added to the button's accessible text. The food name, cadence,
empty state, suggestion maths, exact add payload, saved data and live-region
behavior are unchanged. The only visual change is the icon glyph.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the temporary heavy-bot-traffic notice at 05:22 UTC, so no
Inspicado screens, flows or coverage are claimed. Official pages actually read
were Listonic's https://listonic.com/features/shopping-history (frequent and
recent own purchases suggested first), AnyList's
https://help.anylist.com/articles/weekly-shopping/ (favorite items as a reusable
master list), Bring's
https://www.getbring.com/help-center-main-categories/items-lists (adding items
and item icons), Grocy's https://grocy.info/ and
https://github.com/grocy/grocy-docs/blob/master/tutorials/food.md (minimum stock
and shopping-list context), Paprika's https://www.paprikaapp.com/ (grocery lists
and pantry restocking), Mealie's
https://mealie.io/documentation/getting-started/features/ (meal planning and
shopping lists), NoWaste's https://www.nowasteapp.com/home/ (inventory, expiry
and shared shopping), OLIO's https://olioapp.com/en/ (adjacent food-sharing
context), and W3C's
https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html (4.5:1 for
normal text and 3:1 for large text). These supplied context only; the change
adapts Forq's existing icon rule, not a competitor feature or wording. Public
pages and documentation were available, but no authenticated complete
competitor flow or exhaustive coverage is claimed. Search snippets were
discovery leads, not evidence. No branding, assets or wording was copied.

**D. Verification.** The focused file passed **2/2** after the fix, and the
related six-file run passed **110/110 tests** across staples, shopping flows,
shopping helpers, shared UX, accessibility and typography. Focused ESLint exited
0; normal and strict TypeScript both exited 0. The production build compiled
successfully, finished TypeScript and generated **21/21 pages**. `git diff --check`
passed. Correctly rooted invariants remain **3/5**, with only item 14's known
`ShopTab` **504-line** and **38-against-36 live-region** failures; this round
added neither. Fresh isolated production walks at **390x844** and **1280x900**
used synthetic three-trip history restored through Forq's own Restore flow. The
rendered button contained one `svg.lucide-milk` with `aria-hidden="true"`, no
raw emoji and the visible `6 days · every ~7` cadence. Keyboard Enter added the
actual `Tick Milk` row and removed the due suggestion. Focused axe reported **0
violations, 0 incomplete and 5 passing rule groups** at both widths. Document
scroll width equaled client width, and no page or console errors occurred. All
four final captures were opened and inspected. Evidence and the final reusable
script are in `forq-evidence-2026-12-19-staples-icons/final/` and
`staples-icons-restore-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** The first browser setup seeded localStorage before
the app's first render and triggered minified React hydration error 418. That
run was discarded as verification; the final Restore-flow run above replaced it
without changing product code for the setup issue. The complete test suite,
real screen readers, physical devices, other browsers, dark appearance, 320px
layouts, 200% text and a separate full keyboard-only walk were not run.
Keyboard Enter and a reduced-motion browser context were checked, but no real
screen-reader announcement or motion-feel claim is made. Item 4 remains open
for min-stock surfaces and the separate incomplete contrast review; item 12 is
the next parked design decision and item 14 remains parked. Changed files are
`src/components/StaplesSection.jsx`, `tests/staples-section.test.jsx` (new),
`docs/BACKLOG.md` and this file. Everything is local and uncommitted; no deploy,
push, publish, Notion write, external send or routine change occurred. Routine
state was read and updated locally; product attempts **1**, accepted **1**,
rejected **0**, escalated **0**, with cost **not measured**.

## 19 December 2026 (UTC): below-minimum pantry actions tell the truth

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
idea sentence is: "A pantry warning should open the next honest stock check,
because an automatic minimum cannot be cleared by a manual flag." No new
signature move, visual system, datum, setting, analytics event, integration or
routine was introduced. Existing uncommitted work was preserved.

**B. Proven gap and smallest change.** A row with Eggs at 4 and an always-keep
minimum of 6 displayed **Mark stocked**, but `togglePantryLow()` only flipped
`p.low`; the automatic minimum still made `pantryLow()` true, so the promised
action could not succeed. The new real-flow regression failed before the fix
with **1 failed, 16 passed** because the menu had no **Review stock** item, then
passed **17/17**. `belowMinStock()` is now exported from the existing kitchen
reader and `PantryRow` uses it to distinguish an automatic minimum from the
manual flag. Below-minimum quick actions, menu items and the swipe handler open
the existing correction sheet as **Review stock**; ordinary rows retain their
manual toggle. The correction from 4 to 6 preserves **Always keep 6** and
restores **Mark Eggs running low**, after which both manual-toggle directions
pass. No minimum data model, layout or live-region count changed.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the heavy-bot-traffic notice, so no Inspicado screens or coverage
are claimed. Official pages actually read were Grocy's
https://github.com/grocy/grocy-docs/blob/master/tutorials/food.md, AnyList's
https://www.anylist.com/features, Listonic's https://listonic.com/features,
Bring's https://www.getbring.com/en/features, Paprika's
https://www.paprikaapp.com/, Mealie's
https://mealie.io/documentation/getting-started/features/, NoWaste's
https://www.nowasteapp.com/home/ and OLIO's https://olioapp.com/en/. Grocy
explicitly describes stock below a defined minimum as needing to be bought and
offers an add-below-minimum shopping-list action. The other pages supplied
adjacent shared-list, pantry, expiry, recipe and food-sharing context only.
Public pages and documentation were available, but no authenticated complete
competitor flow or exhaustive coverage is claimed. Search snippets were
discovery leads, not evidence; no branding, assets or wording was copied.

**D. Verification.** The focused file passed **17/17** after the fix, and the
related eight-file run passed **123/123 tests** across kitchen flows, kitchen
helpers, corrections, pantry large-text, pantry intelligence, accessibility,
semantic invariants and typography. Focused ESLint exited 0; normal and strict
TypeScript both exited 0. The production build compiled successfully, finished
TypeScript and generated **21/21 pages**. `git diff --check` passed. The
separate correctly rooted invariant file remains **3/5**, with only item 14's
known `ShopTab` **504-line** and **38-against-36 live-region** failures; this
round added neither. Fresh isolated production walks at **390x844** and
**1280x900** confirmed the **Review Eggs stock** label, no old **Mark Eggs
stocked** action below minimum, the **Review stock** menu item, keyboard Enter
opening the correction sheet, the preserved minimum, both manual-toggle
directions, no horizontal overflow and no page or console errors. Focused axe
reported **0 violations, 0 incomplete and 13 passing rule groups** at both
widths. All four final captures were opened and inspected. Evidence and the
reusable script are in `forq-evidence-2026-12-19-min-stock-review-action/` and
`min-stock-review-action-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** The initial `npm test` command could not find
Vitest because this checkout has no `node_modules/.bin` link; the successful
runs used `node node_modules/vitest/vitest.mjs` directly. An intermediate test
attempt used Escape to close the row menu, which bubbled and closed the parent
sheet; that run was discarded as verification and the test was changed to use
the menu's own Close item. The complete test suite, real screen readers,
physical devices, other browsers, dark appearance, 320px layouts, 200% text, a
separate full keyboard-only walk and a separate swipe walk were not run.
Keyboard Enter and a reduced-motion browser context were checked, but no real
screen-reader announcement or motion-feel claim is made. Item 4 remains open
for the separate incomplete contrast review; item 12 is the next parked design
decision and item 14 remains parked. Changed files are
`src/components/PantryRow.jsx`, `src/lib/kitchen.js`,
`tests/kitchen-flows.test.jsx`, `docs/BACKLOG.md` and this file. Everything is
local and uncommitted; no deploy, push, publish, Notion write, external send or
routine change occurred.

## 19 December 2026 (UTC): below-minimum rows stay findable and explained

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
idea sentence is: "A pantry warning should lead to the same rows in the filter,
the bulk action and the row explanation, because an automatic minimum is not
the separate manual flag." No new signature move, visual system, datum, setting,
analytics event, integration or routine was introduced. The existing monochrome
receipt-ticket pantry remains the deliberate design; a competitor name swap would
not supply Forq's own Always keep value or correction history. New-page, swarm,
SEO, paywall and new-loop sections were skipped because this was one existing
pantry filter and label, not a new page or feature program.

**B. Proven gap and smallest change.** Eggs at 4 with Always keep 6 appeared in
the bulk low-stock action but not in Running low, and the row said only
`definitely have · amount approx.`. The new real-flow regression failed before
the product edit with **1 failed, 17 passed**, receiving `visible: false` and
`explainsMinimum: false`; it passes **18/18** afterwards. `PantryView` now uses
`belowMinStock()` for its status-filter classification, so the row is in Running
low and not in Confirmed sufficient. This is deliberately a pantry-surface
classification: `pantryAvailability()` and recipe quantity maths are unchanged.
`pantryUncertaintyLabel()` appends `below minimum` while preserving the existing
confidence and amount wording. No saved data, minimum, live region or correction
behavior changed.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the temporary heavy-bot-traffic notice, so no Inspicado screens or
coverage are claimed. Official pages actually read were AnyList
https://www.anylist.com/features, Listonic https://listonic.com/features, Bring
https://www.getbring.com/en/features, Grocy https://grocy.info/, Mealie
https://mealie.io/documentation/getting-started/features/, NoWaste
https://www.nowasteapp.com/home/ and https://www.nowasteapp.com/reduce-waste/,
OLIO https://olioapp.com/en/, Paprika https://www.paprikaapp.com/ and its
Paprika-3 Android guide https://dev.paprikaapp.com/help/android/, plus Grocy's
https://github.com/grocy/grocy-docs/blob/master/tutorials/food.md. Grocy's public
https://demo.grocy.info/stockoverview was also walked: its Status selector's
Below min. stock amount option narrowed the demo to Gummy bears and Crisps. Only
the status-filter findability idea was adapted; no branding, assets, screens or
wording were copied. Public text was readable despite some font/cache asset
errors. No authenticated complete competitor flow or exhaustive coverage is
claimed; search snippets were discovery leads, not evidence.

**D. Verification.** The focused file passed **18/18**, and the related ten-file
run passed **155/155 tests** across kitchen, inventory, closed-loop,
recipe-shopping, shop-checks, pantry-intelligence, accessibility,
semantic-invariants and typography coverage. Focused ESLint, normal and strict
TypeScript, `git diff --check` and the production build (**21/21 pages**) passed.
The separate invariant file remains **3/5** with only item 14's known `ShopTab`
504-line and 38-against-36 live-region failures; this round added neither.
Fresh production walks at **390x844** and **1280x900**, with reduced motion and
light appearance, confirmed the row and its `below minimum` note in Running low,
zero Eggs rows in Confirmed sufficient, restoration through Clear filters, the
preserved Always keep 6 and Review Eggs stock action, no horizontal overflow and
no page or console errors. Focused axe reported **0 violations, 0 incomplete and
13 passing rule groups** at both widths. All six final captures were opened and
inspected. Evidence and the reusable script are in
`forq-evidence-2026-12-19-minimum-status/` and `minimum-status-check.mjs`; the
local server was stopped.

**E. Failed and unchecked.** The first 180-second Vitest command timed out during
startup, and a background invocation stalled before test execution; both were
discarded and the successful pre/post runs used the relative-path direct Node
invocation. The complete test suite, real screen readers, physical devices,
other browsers, dark appearance, 320px layouts, 200% text, a separate full
keyboard-only walk, a separate swipe walk and motion-feel verification were not
run. Keyboard focus opened the existing correction sheet and reduced motion was
enabled, but no real screen-reader announcement or motion-feel claim is made.
Item 12 remains the next parked design decision; item 14 stays parked, item 4
remains open for the broader contrast review and item 5 for the wider hands-on
review. Changed files are `src/components/PantryView.jsx`, `src/lib/kitchen.js`,
`tests/kitchen-flows.test.jsx`, `docs/BACKLOG.md` and this file. Everything is
local and uncommitted; no deploy, push, publish, Notion write, external send or
routine change occurred. Routine state was read and updated in the local backlog;
product attempts **1**, accepted **1**, rejected **0**, escalated **0**, cost
**not measured**.

## 19 December 2026 (UTC): photo suggestions keep a name and focus

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
idea sentence is: "A photo suggestion should be editable without losing the
person's place, and an unnamed suggestion should not become an invisible pantry
row." No new signature move, visual system, datum, setting, analytics event,
integration or routine was introduced. The existing monochrome pantry and its
sample-shelf disclosure remain deliberate; a competitor name swap would not
supply Forq's own catalogue suggestions or correction history. New-page, swarm,
SEO, paywall and new-loop sections were skipped because this was one existing
capture flow, not a new page or feature program.

**B. Proven gap and smallest change.** The new real-flow regression failed before
the product edit with **1 failed, 18 passed**: a blank suggestion saved with no
explanation, no disabled save and no field association. `PantryCapture` now
keeps the draft open, reuses its existing `role="status"` element for the error,
associates the blank input through `aria-invalid` and `aria-describedby`, and
disables save until every suggestion has a name. Correcting the name clears the
error and re-enables save. The first validation-only run also exposed that the
row key used the editable name, remounting the input while typing; the key now
uses the stable `original` identity, and the regression checks focus as well as
the current field. The intermediate attempt is retained in the evidence and is
not claimed as a pass. The final focused file passes **19/19**. No saved-data
model, recogniser, pantry maths, permission check or live-region count changed.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the temporary heavy-bot-traffic notice, so no Inspicado screens or
coverage are claimed. Official pages actually read were AnyList
https://www.anylist.com/features, Listonic https://listonic.com/features, Bring
https://www.getbring.com/en/features, Mealie
https://mealie.io/documentation/getting-started/features/, Paprika
https://www.paprikaapp.com/, NoWaste https://www.nowasteapp.com/home/ and
https://www.nowasteapp.com/reduce-waste/, OLIO https://olioapp.com/en/, and
Grocy's https://github.com/grocy/grocy-docs/blob/master/tutorials/food.md.
Grocy's public https://demo.grocy.info/stockoverview and linked
https://demo.grocy.info/purchase were inspected; Purchase marks Product, Amount,
Quantity unit and Due date as required, and the tutorial calls Name required.
Only the required, recoverable editing idea was adapted. No branding, assets,
screens, code or wording were copied, and no demo form was submitted. Bring had
failed video assets and an existing console error; the Grocy tutorial repository
is archived/read-only. No authenticated complete competitor flow, exhaustive
coverage or independent verification of marketing claims is claimed. Search
snippets were discovery leads, not evidence. Full notes are in
`forq-evidence-2026-12-19-pantry-capture-validation/research.md`.

**D. Verification.** The focused file passed **19/19**, the rooted related
seven-file run passed **70/70**, and `advanced-flows.test.jsx` passed **23/23**,
for **112 tests** across the focused and related runs. Full and focused ESLint,
normal and strict TypeScript, `git diff --check` and the production build
(**21/21 pages**) passed. The separate rooted invariant file remains **3/5**
with only item 14's known `ShopTab` 504-line and 38-against-36 live-region
failures; this round added no live region. Fresh production walks at
**390x844** and **1280x900**, with reduced motion and light appearance, confirmed
the blank error, preserved focus and draft, disabled save, the complete `Oat
milk` correction, successful pantry add, no horizontal overflow and no page or
console errors. Focused axe on the changed input, status and save control
reported **0 violations, 0 incomplete and 15 passing rule groups** at both
widths. All four final captures were opened and inspected. Evidence and the
reusable script are in `forq-evidence-2026-12-19-pantry-capture-validation/`
and `pantry-capture-validation-check.mjs`; the local server was stopped.

**E. Failed and unchecked.** The npm wrappers could not find the checkout's
missing `.bin` links, and an unrooted ESLint invocation could not resolve
`next/babel`; those invocation errors were corrected by using the repository
root and direct Node binaries. A multi-file background invocation was stopped
before a complete summary and is not counted as verification; the rooted reruns
are the evidence. The complete test suite, real screen readers, physical
devices, other browsers, dark appearance, 320px/200% text, real photo/OCR
upload, a separate full keyboard-only walk, a separate swipe walk and
motion-feel verification were not run. Existing empty and sample-loading
coverage remained green, but those states were not separately captured in this
browser run. Keyboard typing and reduced motion were checked, but no real
screen-reader announcement or motion-feel claim is made. Item 12 remains the
next parked design decision; item 14 stays parked, item 4 remains open for the
broader contrast review and item 5 for the wider receipt/pantry hands-on review.
Changed files are `src/components/PantryCapture.jsx`,
`tests/kitchen-flows.test.jsx`, `docs/BACKLOG.md` and this file. Everything is
local and uncommitted; no deploy, push, publish, Notion write, external send or
routine change occurred. Product attempts **1**, accepted **1**, rejected **0**,
escalated **0**, cost **not measured**.

## 19 December 2026 (UTC): receipt validation stays with its fields

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
idea sentence is: "A receipt correction should explain the exact field that
needs attention without taking away the person's draft or place." No new
signature move, visual system, datum, setting, analytics event, integration or
routine was introduced. New-page, swarm, SEO, paywall and new-loop sections were
skipped because this was one existing receipt flow, not a new page or feature
program.

**B. Proven gap and smallest change.** Two new real-flow regressions failed
before the product edit with **2 failed, 23 passed**: the validation messages
had no IDs and the editable fields had no associated description. `ReceiptScan`
now gives blank names and invalid quantities/prices stable `aria-invalid` and
`aria-describedby` state. Both messages share the existing single alert wrapper,
so the live-region count does not increase. Correcting a value clears its state
and re-enables save when the rest is valid; the draft and keyboard focus stay
intact. No parser, saved-data model, pantry maths, permission check or analytics
behavior changed. The final focused file passes **25/25**.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime found the
temporary heavy-bot-traffic notice; the homepage returned HTTP 503, so no
Inspicado screens or coverage are claimed. Official pages actually read were
AnyList https://www.anylist.com/features, Listonic
https://listonic.com/features, Grocy's public
https://demo.grocy.info/purchase, NoWaste https://www.nowasteapp.com/home/ and
Mealie https://mealie.io/documentation/getting-started/features/. Grocy shows
inline required and valid-number guidance; no demo form was submitted. Only the
field-associated, recoverable editing idea was adapted. No branding, assets,
screens, code or wording were copied, and no authenticated complete competitor
flow or exhaustive coverage is claimed. Full notes are in
`forq-evidence-2026-12-19-receipt-validation-associations/research.md`.

**D. Verification.** The focused file passed **25/25**, and the rooted related
seven-file run passed **91/91**, for **116 tests** across the two runs. Focused
ESLint, normal and strict TypeScript, `git diff --check` for the changed source
and test, and the production build (**21/21 pages**) passed. The separate
invariant file remains **3/5** with only item 14's known `ShopTab` 504-line and
38-against-36 live-region failures; this round added no live region. A fresh
OpenBot browser walk at **1905x955** against the temporary production server
confirmed the blank-name and invalid-price states, matching descriptions,
preserved focus, disabled save, valid corrections and a successful local sample
save into Smart pantry with five items and £12.38. The final snapshot had no
diagnostics and the server was stopped. Evidence is in
`forq-evidence-2026-12-19-receipt-validation-associations/`.

**E. Failed and unchecked.** Two browser-script invocation errors, an ambiguous
List target and a DOM read outside the browser sandbox, were corrected before
the final walk; they were not product failures. The complete test suite, phone
and small-screen walks, real screen readers, axe or another accessibility
scanner, physical devices, other browsers, dark appearance, 320px/200% text,
real photo/OCR upload, full keyboard-only and swipe walks and motion-feel
verification were not run. The browser walk used sample receipt text, not a real
receipt image. Item 12 remains the next parked design decision; item 14 stays
parked, item 4 remains open for the broader contrast review and item 5 for real
photo/OCR, receipt CSV, permission and wider receipt/pantry hands-on review.
Changed files are `src/components/ReceiptScan.jsx`,
`tests/advanced-flows.test.jsx`, `docs/BACKLOG.md` and this file. Everything is
local and uncommitted; no deploy, push, publish, Notion write, external send or
routine change occurred. Product attempts **1**, accepted **1**, rejected **0**,
escalated **0**, cost **not measured**.

## 19 December 2026 (UTC): receipt CSV imports tell the truth about permission

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo: steps 1, 3 and 7, the relevant build and state guidance, and step 15. The
existing routine state file and backlog were read before choosing the slice and
updated afterwards; no routine was created or schedule changed by the product
work. The idea sentence is: "A receipt import should never say it succeeded when
household rules refused the write, and a blocked attempt should leave the
person's CSV untouched." No new signature move, visual system, datum, setting,
analytics event or integration was introduced. The existing monochrome sheet is
a deliberate project choice; swapping in a competitor name would not change the
Forq permission state or the draft-preservation requirement. New-page, swarm,
SEO, paywall and new-loop sections were skipped because this was one existing
import flow, not a new page or feature program.

**B. Proven gap and smallest change.** A profile with shopping access but pantry
editing off could open **List → Import receipts**. The final real-flow regression
failed before the product edit with **1 failed, 2 passed**: the action was
enabled, no explanation was present, the UI showed **Imported**, the CSV was
cleared, and zero shops were saved. `ReceiptCsvImport` now requires both
shopping and pantry access before `run` starts a batch. A restricted profile gets
**Import permission required**, a visible explanation linked by
`aria-describedby`, and a disabled action. The draft stays editable and no
success state is set. Allowed imports and their one-step undo are unchanged; no
parser, saved-data model, permission rule, analytics or live region changed.
The focused file passes **3/3** after the edit.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and https://inspicado.com/apps/1593779280/recime returned
HTTP 503 with the temporary heavy-bot-traffic notice, so no Inspicado screens or
coverage are claimed. Official pages actually read were AnyList
https://www.anylist.com/features, Listonic https://listonic.com/features, Grocy's
public https://demo.grocy.info/purchase, NoWaste
https://www.nowasteapp.com/home/ and Mealie
https://mealie.io/documentation/getting-started/features/. AnyList and Listonic
describe shared household lists; Grocy shows required and valid-number guidance.
No demo form was submitted and no marketing claim was independently verified.
Only the narrow truthful-blocked-action and draft-preservation idea was adapted.
No branding, assets, screens, code or wording were copied, and no authenticated
complete competitor flow or exhaustive coverage is claimed. Full notes are in
`forq-evidence-2026-12-19-receipt-csv-permissions/research.md`.

**D. Verification.** The focused file passed **3/3**, and the related six-file
run passed **59/59**, including that focused file. Focused ESLint, normal and
strict TypeScript, `git diff --check` for the changed source and test, and the
production build (**21/21 pages**) passed. The separate invariant file remains
**3/5** with only item 14's known `ShopTab` 504-line and 38-against-36
live-region failures; this round added no live region. Fresh production browser
walks at **390x844** and **1280x900** used a synthetic backup restored through
Settings with shopping on and pantry off. They confirmed the disabled action,
matching description, preserved CSV, no false success, no horizontal overflow
and no page or console errors; both captures were inspected and the server was
stopped. Focused axe reported zero violations at both widths. Phone had zero
incomplete checks; desktop retained one color-contrast incomplete on the
existing format paragraph, so no full-page clean-axe claim is made. Evidence is
in `forq-evidence-2026-12-19-receipt-csv-permissions/`.

**E. Failed and unchecked.** An earlier harness attempt clicked before
asynchronous profile adoption and was discarded as a timing artifact; the final
before run first proved the restricted pantry gate. The complete test suite,
real screen readers, physical devices, other browsers, dark appearance,
320px/200% text, real photo/OCR upload, the CSV file picker, full keyboard-only
and swipe walks and motion-feel verification were not run. The browser walk used
pasted CSV and a synthetic local profile, not a real household account or receipt
image. Item 12 remains the next parked design decision; item 14 stays parked,
item 4 remains open for the broader contrast review and item 5 for real
photo/OCR, the CSV file picker and wider receipt/pantry hands-on review. Changed
files are `src/components/ReceiptCsvImport.jsx`, `tests/import-undo.test.jsx`,
`docs/BACKLOG.md` and this file. Everything is local and uncommitted; no deploy,
push, publish, Notion write, external send, payment or data deletion occurred.
Product attempts **1**, accepted **1**, rejected **0**, escalated **0**, cost
**not measured**.

## 19 December 2026 (UTC): food diary photo choices survive pending samples

**A. Context and idea.** The small-fix route from local skill revision 34 stayed
solo and used the existing capture pattern, state guidance and verification
tiers. The idea sentence is: "A shopper who chooses a newer photo while sample
suggestions are pending keeps that photo, without an older timer taking over the
capture or surviving its close." No new visual direction, signature move,
setting, analytics event or integration was needed.

**B. Gap and smallest change.** The pre-fix `PhotoRecognise` implementation used
an unversioned `setTimeout` that could set suggestions and clear the busy state
after a newer file choice, and had no unmount cleanup. The completed change
tracks the timer and a request identity, cancels pending work for a newer photo,
newer sample or unmount, and ignores stale callbacks. Existing loading, empty
and offline-message UI remains. No recogniser, saved-data model, permission,
layout or live region changed. A valid before-run was not obtained in this
round, so the gap is code-inspected and the after behavior is tested rather than
claimed as a reproduced before/after failure.

**C. References and boundaries.** Fresh OpenBot browser checks of
https://inspicado.com/ and
https://inspicado.com/apps/1593779280/recime returned HTTP 503 at 19:26 and
19:29 GMT with the temporary heavy-bot-traffic notice. No reference screens,
flows, branding, assets or wording were available or copied. React's official
`useEffect` cleanup reference and WCAG 2.2 Success Criterion 4.1.3 were read.
The existing message UI was retained and no new live region was added.

**D. Verification.** The focused `vmThreads` run passed **2/2**. The related
four-file run passed **41/41**, including all 25 advanced flows and all five
invariant checks. Focused ESLint, normal and strict TypeScript, the source/test
diff check and the production build (**21/21 pages**) passed. The tests use the
real component and `AppProvider` with fake timers and a synthetic file; they
exercise preservation and cleanup, not a physical camera or real image
recognition. Evidence is in `forq-evidence-2026-12-19-log-capture-pending-choice/`.

**E. Failed and unchecked.** The first focused attempt hit ENOSPC before running
tests. Default fork and thread workers then timed out before loading tests;
`vmThreads` succeeded. Isolated before-run attempts were blocked by a Windows
dependency-copy fallback and module-resolution failure, and the temporary copy
was removed. No valid before result is claimed. The complete suite, fresh
browser walk, physical camera/file picker, real image recognition, screen
readers, physical devices, other browsers and independent complete staged-diff
review remain unchecked. Changed files are `src/components/LogCapture.jsx`,
`tests/log-capture-pending-choice.test.jsx`, `docs/BACKLOG.md` and this file.
Everything is local and uncommitted; no deploy, push, publish, merge, Notion
write, external send, routine change or data deletion occurred. The pre-merge
wait remains open because all checks are not green and this routine is
local-only. Product attempts **1**, accepted **1**, rejected **0**, escalated
**0**, cost **not measured**.

### 19 December 2026, 20:06 GMT round | Diary barcode to My foods

**Job and evidence before implementation.** A shopper entering an unknown
packet code should be able to record its nutrition once and find it by that
code next time. The diary already promises this. LogTab opens ordinary search
instead, BarcodeScanner passes no code and makeCustomFood drops the barcode.
The existing unknown-code test ends at the message. These are code findings.
There is no usage baseline or estimate of how often this happens.

**Design.** Quick, exact, forgiving. Keep the packet number with its serving.
Use one existing custom food form and the existing portion sheet. The generic
search detour fails the job because it has no link to the packet. A recognised
product still goes to portion selection. An unknown one opens the form with
the number ready to check, including leading zeroes. Focus the name. Reject
an incomplete or already assigned code without losing the other fields.
Use the current serving and calorie checks. Save to My foods, then choose
a portion. Saving a product alone must never log a meal.

**Data and limits.** Use the existing barcode property and combined catalogue,
with the same persistence, optional household sync, export and removal as the
custom food. The input remains a draft until save. No separate index, settings,
request, permission, cost, analytics or new operator. Existing camera loading,
error and manual fallback apply. Creation and matching are local and synchronous.
Keep the existing styling. No branding, launch or paywall work is involved.
Park more code formats until supported by the shared lookup and real examples.
Check with the real diary in tests by creating, logging and re-entering a code.
Reject duplicate associations and guard against an older scan changing the
chosen number. Review on the next diary verification before release. Track
successful repeat matches and failed saves in tests only.

**References.** [Inspicado](https://inspicado.com/) and its
[ReciMe listing](https://inspicado.com/apps/1593779280/recime) both returned
503 with an offline notice. No gallery flows were available.
[Cronometer](https://support.cronometer.com/hc/en-us/articles/360019865411-Mobile-Foods-Tab)
documents creation from a missed scan, manual nutrient input and search across
custom foods. That keeps the action close, uses packet data and supports reuse.
[MyFitnessPal](https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner)
describes a fallback for failed reads, correction for wrong matches and reuse
after entering a missing item. These help distinguish reading, verifying and
saving. Only the public help pages were inspected, with no assets or copy reused.

**Result and evidence.** The new diary test failed against the previous code
at the transition to the creation sheet. After the change, 50 tests passed
across logging, food logic and invariants. Five targeted diary tests and
form lint passed again after moving field errors beside their inputs.
The repeat run overlaps the first count. Focused ESLint, both type checks
and the production build passed (21 static pages, existing React warning).
One product change attempted and accepted locally, none rejected or escalated.
Cost was not measured. No live change was made.

In the production demo on localhost at 390 px with reduced motion, a typed
code beginning 00 arrived intact. A duplicate sent focus back to the code
with its error attached. Name, serving and calories remained. Correcting the
code and pressing Enter showed a 50 g portion. Only confirming the portion
added 180 kcal. The next lookup matched the same custom food. At 1280 px,
missing name and calories each had a linked error and Escape returned focus
to Barcode. The form had no horizontal overflow at either width. The browser
had no native barcode detector. The late image result used a simulated
detector in the test. No physical camera, screen reader, motion recording,
cross-device sync, reload, export, deletion or full-suite result was verified.
No separate brand or layout was introduced. A gallery comparison was
unavailable. The full pending change set still needs review before merging.

**Follow-up on this round.** In memory, three example foods with 8, 12 and
13 digits beginning with 00 went through both the saved-state and backup
readers and the app's startup logic. The rebuilt catalogue found the right
food ID, serving size and calories for each exact code. All three duplicate
attempts were rejected on both paths. This checks how the data is read.
Browser storage, a device restart and the export screen remain untested.

## 20 December 2026, 17:15 GMT round | Diary portion check

**Job before implementation.** A person weighing food should be able to
count the same portion twice or three times, then go back to one. In
`FoodDetail`, a weight outside the presets uses the running total as the
next multiplier base. Clearing the field also forces 1 into it. The code
predicts 37 g, 74 g, then 222 g for three equal portions. Test this against
the component. No evidence yet of how often people hit this.

**Decision.** Keep the diary precise, forgiving and clear. Use the existing
How much? and Adjust portion sheets. One weighed serving times its count
drives the total, nutrient ticket and save. A fresh weight, slider change
or preset starts one portion again. Blank or non-positive input must keep
the meal and time, offer a correction at the field and never log a substitute.
Quick entries have no serving size and must still save. No extra calculator,
dialog, loading state or second save path. This is synchronous local maths.
The diary remains the sole record. No new data, account, permission, cost,
dependency, tracking, setting or change to export, retention or deletion.

Keep Forq's Inter stack, ink #131316, muted #4d4d55, line #dcdce1,
surface #ffffff and error #b3403f through the existing theme tokens.
Use the existing left-aligned controls and shared field error. The portion
and total belong together. A generic counter alone can't show which amount
is being multiplied. Keep the current icons, corner sizes and motion.

**Evidence.** [Inspicado](https://inspicado.com/) and its
[ReciMe listing](https://inspicado.com/apps/1593779280/recime) both showed
the offline notice and HTTP 503. No product screens were accessible.
[Cronometer](https://support.cronometer.com/hc/en-us/articles/360018193011-Add-a-Food)
separates measure and count, previews nutrients and waits for confirmation.
[MyFitnessPal](https://support.myfitnesspal.com/hc/en-us/articles/360032272852-What-to-do-if-the-serving-size-you-need-isn-t-available)
describes a fixed unit, changing its multiplier and reusing adjusted amounts.
Public help only. No designs, assets or wording taken.

**Check.** Increasing and decreasing must keep the original amount per
portion and save exactly the previewed total once. Check invalid input,
correction, editing and preset changes. No usage baseline or new analytics.
Review at the next release decision with Henry against wrong totals, blocked
valid saves and lost drafts. Keep only if all pass. Whole-release candidate,
local only. Reverting the editor needs no data migration. Park reusable
custom presets until repeat-entry evidence warrants new stored data.

### Result and checks

The four new component tests failed on the prior editor and passed after
the repair. Three 37 g servings showed 222 g before. The slider had the
same compounding error, clearing a weight inserted 1 g, and saving a Quick
Add edit read a missing serving label. The editor now multiplies one
unchanged portion by the count and saves the preview once. Changing the
weight directly starts a new count. Quick Add saves its nutrient fields
without looking for a serving.

In the local production demo at phone width, almonds went from 37 g to
111 g and back to 74 g. Clearing the weight removed the calorie estimate.
Saving the blank field focused it and linked the error. After correction,
Lunch kept 17:47 and showed a single 111 g entry at 643 kcal. At desktop
width, editing it to three 37.5 g portions updated that row to 112.5 g at
651 kcal. No horizontal page or dialog overflow in either check.

The browser also exposed a mismatch. A native slider with 5 g steps
reported 115 for a typed 112.5 g total. Kept those steps for adjustments
and supplied the exact weight and unit as its accessible value text, or
“No valid weight” while correcting input. Component tests cover these
values for grams, millilitres and invalid drafts. A physical phone decimal
keypad and actual screen-reader announcements remain unchecked.

The first six-file run passed 63/63, along with focused lint and both type
checks. The local production demo ran before the slider text change. The
Windows npm build shortcut could not find Next.js. The production build
was available and served locally. No fresh build followed the slider edit.

After that edit, diary portions, logging, nutrition and analytics passed.
The environment and invariant checks each hit the 30-second limit on a
source scan. Both files passed in isolation, 14/14 with a 180-second limit
for that command only. These tests overlap the first run. No project
settings changed. The older full suite has no final result. A full run and
review of the combined work remain open. One change accepted locally,
none rejected or escalated. Cost was not measured.

## 20 December 2026, 22:21 GMT round | Quick add corrections

### Before implementation

Calm, exact, forgiving. Quick add should feel like checking a food label.
The person logging a meal should be able to correct just one figure and keep
the meal, time and other figures. The distinctive detail is the difference
between an unknown amount and an explicit 0 g on the diary ticket.

Evidence from the working tree. Add food checks only calories. Adjust portion
saves the four numbers without checking them. A number field's minimum alone
cannot stop these button handlers. The README calls macros optional and the
nutrient model distinguishes blank from zero. No frequency data is available.

- Keep the existing left-aligned grid, type scale, units and single action.
  Use ink #131316 on white, muted #4d4d55, line #dcdce1 and error #b3403f
  through the app theme. Use an attached correction in place of a generic
  toast or another confirmation screen. No new styling or motion system.
- From Add food or a saved Quick add row, enter positive calories and optional
  non-negative grams. Allow decimals. On failure return focus to the first
  affected field, name the correction and preserve the draft. A valid retry
  must add or update exactly one row. A preset must still work after an error.
- Both paths use the same fields. Keep the existing diary actions, presets,
  storage, editing, removal and backup routes. This is a synchronous local
  check with no waiting state, new data, permissions, service or running cost.
  No account, analytics or settings change. Keep weighed portions separate.
- Guard against duplicate rows, lost drafts and false zeroes with regression
  tests. No live baseline or rollout. Revisit with Henry if actual diary
  reports show rejected valid entries. Leave wider nutrition changes out.

[Inspicado](https://inspicado.com/) returned HTTP 503 with a temporary offline
notice. No gallery flow was accessible. The public
[MyFitnessPal Quick Add guide](https://support.myfitnesspal.com/hc/en-us/articles/360032621971-Getting-started-with-Quick-Add)
keeps meal context, permits calories alone and makes correction available
later. The [W3C form guidance](https://www.w3.org/WAI/tutorials/forms/notifications/)
shows how to identify the error, link it to the field and focus the first
problem. These were reference behaviours only. No signed-in screens, wording,
assets or branding were used.

### Result and checks

The original edit handler accepted blank calories and −3 g of fat together
in a regression test. Both forms now focus the first invalid field and link
it to one visible alert. Correcting it or choosing a preset clears the error.
The existing theme, two-column layout and labels remain. Calories and grams
stay next to their numbers, and the diary ticket still distinguishes a blank
from 0 g. There is no new motion or public page.

The browser check found a second failure in this same save path. Adding
275 kcal updated the day, but the week displayed `NaN`. Quick add stores a
number with its source and confidence. The weekly calculation tried to add
the entire object. It now uses the diary's existing nutrient sum for each
nonempty day, including the same rounding for weighed foods. No records
were rewritten.

- In a local demo diary at 360 × 800 with dark mode and reduced motion,
  blank calories and −2 g protein each led to the affected field. Correcting
  protein to 12.5 g saved one 275 kcal lunch. Reopening showed blank carbs
  and 0 g fat. Switching to dinner and entering 0 kcal kept the draft and
  time. The invalid field had a visible focus indicator.
- At 1280 × 850, a lone minus sign in carbs triggered the linked error.
  After correction, a 302 kcal dinner replaced lunch once. Adding a 650 kcal
  breakfast then gave 952 kcal for both the day and the week. Both dialog
  widths fit without horizontal scrolling.
- The preview used the current diary components, demo state and existing
  CSS. The first standalone bundle hit an unused `emojiFor` import in
  `store.jsx`. The preview compiler omitted unused imports on retry. The
  backend status endpoint was absent in this component preview. No build
  configuration changed. A physical keypad and spoken feedback remain
  untested. No usage or cost data was collected.

## UI unslop rules (24 Dec 2026)

Source: @gkurttech, "How to unslop your UI, part 1" —
https://x.com/gkurttech/status/2136014514784989589. Henry's standing rule
(24 Dec 2026): every screen follows these ten, and each round audits against
them before shipping.

1. **No coloured left borders.** No accent bar on the left of a card, row,
   callout or alert. Use spacing, weight, a neutral border or a plain
   background. (Removed from the list-row warning note, `.home-hero` and the
   printed recipe note.)
2. **Delete extra text.** Cut helper sentences that repeat a label, eyebrows,
   subtitles and filler. If a label says it, the paragraph under it usually
   does not need to.
3. **Never nest modals.** One layer: inline expansion, a popover, a separate
   page or a sheet — never a modal on a modal. The You sheet swaps its content
   between the hub and the panel it opens; Privacy & data expands inline
   inside Settings; a pantry correction expands inline under its row.
4. **Write plain copy.** Short, concrete words. No jargon, no marketing voice
   ("seamlessly", "effortlessly", "unlock", "supercharge"), no exclamation
   marks. Say what the thing does and what happens next.
5. **Critique it, then delete more.** After the first pass, review the screen
   like a picky designer and remove what does not earn its place.
6. **Badges are for exceptions.** Pills and badges only for the unusual state
   (a warning, a missing item, a confirmation needed). Normal states — price
   source, staleness, "recognised", "complete", "Built" — are plain text.
7. **No layout shift.** Reserve space for images, fonts, async data and
   banners: fixed aspect boxes, skeletons with the final size, system fonts.
8. **Make the full row clickable.** A list row is one target — the whole row
   is the button or link, not a small "View" button repeated on the right.
9. **Study real apps.** Copy the patterns of well-made products in the niche
   (Linear, Stripe, Notion, Vercel, Apple) — spacing, type scale, density,
   empty states — instead of inventing a look.
10. **Use one skeleton.** One loading skeleton style across the app (`.skeleton`
    in `src/index.css`), matching the real content's layout.
