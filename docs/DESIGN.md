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
