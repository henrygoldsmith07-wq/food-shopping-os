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
