# Forq — interface fixes (CLAUDE.md)

Accumulated UI fixes from the design passes. Every pass appends; nothing is deleted.

## Beautiful-UI pass — 29 Dec 2026 (docs/ui-references.md bar)

- **One anchor per screen.** Home leads with the Week Jar (one marble per dinner night), Plan with the week-cost numeral + Life Dots, Shop with the basket numeral, Pantry with the pantry jar, Cook with the cook-time numeral, onboarding with the jar filling up. A new screen adds its anchor first, then everything quiet.
- **One accent colour per screen, drawn from food.** Paprika (Week, Cook, onboarding, /demo), basil (Shop, /pricing), honey (Plan, Recipes), clay (Pantry). Ink stays the default when the person picked their own accent in Settings.
- **Dark mode follows the nine rules** (docs/dark-mode-rules.md in the captain drive): tinted black `#0c0e0f`, lighter cards above it, dimmed sidebar, softened semantic colours, ~90% white text, thinner heavy weights, soft light top edge on cards, accent pulled from content.
- **No text in the system font weight 900 in dark** — `.font-black` → 800 and `.font-extrabold` → 700 under `[data-theme="dark"]` so light text does not look bolder than it is.
- **Numerals are the hierarchy.** `.numeral` (tabular, −0.045em) at 3.5rem is the one display figure per anchor; `tests/typography.test.js` allows 3.5rem and 4.5rem as display steps.
- **Big pill buttons.** `.pill-btn` is the one bright action per screen; `.pill-btn-soft` and `.pill-btn-quiet` are the secondary tools. `PrimaryAction` renders label + hint on one line so it never stacks into two sentences.
- **Materials over rectangles.** `.card` carries a soft shadow and a thin light top edge; `.card-anchor` is the one lit object per screen (tinted radial wash behind the content). No decorative gradients in markup (`tests/typography.test.js` enforces this) — the anchor wash lives in CSS only.
- **Life Dots** (`.life-dot`) share the jar's marble highlight so a row of dots reads as physical marbles, not chips.
- **One thing still moves at rest**: `.week-jar` floats a hair (`jar-float`, 5.5 s); the reduced-motion rule stops it.
- **Onboarding playbook** (Bevel): goal → "What's holding you back?" (four real blockers, each routing to a real feature with a preview) → context → first dinners (jar fills) → permissions late (reminders, only when the value has been shown). No paywall screen: Forq is free and nothing is on sale.
- **No eyebrow above a screen title.** `AppHeader` shows the title only; `TITLES[tab].eyebrow` stays in the source for the navigation registry test but is not rendered.

## Animated objects — 30 Dec 2026 (animated-apps recipe, restyle)

- **Ask for an object, not an app.** The egg timer is an egg (`EggTimer.jsx`), the week is a receipt (`WeekCostCard.jsx`), Home is a jar (`WeekJar.jsx`). The object shows the data: dial = time left, yolk = doneness, marble = planned night, receipt line = dinner.
- **Springs, not easing.** `cubic-bezier(0.34, 1.56, 0.64, 1)` on `transform` only. Never animate layout; the egg's wobble amplitude lives in `--egg-wobble-amp` and dies as the yolk sets.
- **Design the state after the last item.** A full week keeps its receipt and gets the "Week full" stamp rather than an empty state; the egg at 0:00 keeps the egg and says "Ready".
- **Sound and timers.** Web Audio is created lazily inside the click that starts the timer and wrapped in try/catch, so jsdom and browsers without audio still pass; the countdown runs on a 250 ms interval against a deadline, not a decrementing counter.
- **Long names break leaders.** A dish name over ~16 characters gets the two-line receipt layout (`receipt-line-wrap`); check 390px screenshots before calling a ticket row done.
- **The `.segmented-btn` active look exists twice** — `[aria-pressed="true"]` for plain buttons and `.is-on` for buttons that also carry `aria-pressed` — keep both rules in `src/index.css` when adding a switch.
- **Rules that bite:** `tests/typography.test.js` scans JSX for text sizes and `rounded-*` tokens; the 3.5rem / 4.5rem display steps are already allowed. Onboarding.jsx must stay ≤ 500 lines with `<OnboardingCostLine recipes={starterRecipes} household={household} budget={budget} picked={picked.length} />` verbatim. `Free.</strong>` and the promise sentence are locked. The dock has no GitHub credential: push and PR from DESKTOP-DDJCLSO.
