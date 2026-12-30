# Forq — beautiful-UI design pass (29 Dec 2026)

Audit against Henry's UI reference pack (`docs/ui-references.md`: KILO onboarding, Push, urvak home, HephraUI study onboarding, First Rep Club, free-trainer 3D, rehanxahmed tea timer, TalktoFit 3D), the unslop rules parts 1–5, the jaimin taste rules, the dark-mode rules and Bevel's onboarding playbook.

## 1. Audit — what was wrong (before screenshots at 390 × 844)

| Screen | What it looked like | Gap vs the bar |
|---|---|---|
| Onboarding step 1 | White card, four equal-weight goal buttons, no anchor, no sense of an object; submit-blocking duplicated headers (Step label, note, eyebrow and h2 above the form) | No visual anchor, no "what's holding you back", nothing feels like food; default card stack |
| Onboarding step 3 | Recipe cards with flat grey icon tile; nothing shows the pick building anything | No payoff preview, no numeral |
| Week (Home) | Stack of equal cards — adoption card, next-action card, tonight card, today's meals, week status, needs attention | No anchor: every block the same weight; eye has nowhere to land |
| Shop | Header, chips, card with a 1.375rem estimate, chip row, button grid of six equal pills | The basket (the screen's point) is smaller than the page title; tool buttons compete with the list |
| Plan | Small cost numeral inside an ordinary card, then status cards | No anchor; "This week's food" is the reason the screen exists and it was 24px |
| Pantry | Three ticket rows inside a plain card | Reads like a receipt stub, no object |
| Cook | One card and a blank page | Thin; nothing below the fold |
| Everywhere | Flat rectangles, no shadows, ink-only accent, no oversized numerals | Missing "real materials, soft shadows, generous space, big pill buttons" |
| Public pages | /demo and /pricing: centred text, one black button, plain cards | No anchor, no numeral |

## 2. The anchor per screen

- **Week Jar** (`src/components/WeekJar.jsx`) — a glass jar with one marble per dinner night of the week: filled for planned, dashed hollows for open. It is the Home anchor (with the big `6/7` numeral), the onboarding promo page, the step-3 picker and the pantry (items tracked).
- **Life Dots** (`src/components/LifeDots.jsx`) — the jar in a row: filled marble = planned, ticked = done, hollow ring = open, dash = night off. Used on Plan and in the onboarding payoff previews.
- **Oversized numerals** — `.numeral` at 3.5rem: week cost on Plan, basket on Shop, dinners planned on Home, pantry count, cook time on Cook, the `£0` on /pricing, the `7` on /demo.

## 3. One accent per screen, drawn from food

| Screen | Accent | Where it lives |
|---|---|---|
| Week, Cook, onboarding, /demo | Paprika `#c8472b` | `data-screen` on `.app-shell` → CSS |
| Shop, /pricing | Basil `#2c6e4e` | same |
| Plan, Recipes | Honey `#96640f` | same |
| Pantry | Clay `#975433` | `.screen-clay` on the sheet body |

The person's own accent (Settings → Appearance) still wins: the food accents only apply when `app.accent === 'mono'`.

## 4. Materials, not rectangles

- `.card` gains a soft two-layer shadow and a thin light top edge (`--edge-top`); hover lifts the border slightly.
- `.card-anchor` is the one lit object per screen: a soft radial wash of the screen accent behind the content.
- `.pill-btn` (big 52px pill, accent fill, shadow), `.pill-btn-soft` (white pill), `.pill-btn-quiet` (ground pill) replace the small rounded-xl buttons in anchors and on `PrimaryAction`.
- `.segmented` pill switch replaces the Shop view chips and the Plan Week/Month chips.

## 5. Onboarding playbook (Bevel's five things)

1. **Ask what's wrong before selling** — step 1 now asks "What's holding you back?" with four real blockers: I buy things I already have · I don't know what to cook · I spend too much on food · Food goes off before I use it.
2. **Every answer gets a payoff** — each blocker routes to a real Forq feature (Pantry check, Tonight's pick, Budget headroom, Use-first) and shows a preview (subtracted rows, a ticket line, three flagged dots).
3. **Permissions late** — reminders are asked only on the final step, after the jar and the picked dinners have shown the value, with a one-line reason; declining changes nothing.
4. **Paywall at peak momentum** — not applicable: Forq is free and nothing is on sale; /pricing says so.
5. **Onboarding continues after** — the first-run card on Home ("Your first meals are ready") and the Week Jar carry the promise into the app.
- One idea per screen: goal → blockers + name → context (people, diet, budget) → first dinners (the jar fills) → start.
- Progress is dots (an elongated active dot), not a labelled step counter alone; "Step 2 of 3" stays for screen readers only.

## 6. Dark mode (9 rules)

Tinted black `#0c0e0f`; cards lighter (`#171a1c`) than the page; sidebar dimmed (`#090b0c`); semantic colours softened; text ~90% white (`#e7e7e4`); heavy weights thinned (800/700 in dark); soft light top edge; accent derived from content; the jar's marbles keep their highlight at lower opacity.

## 7. Design decisions

### One-way doors (hard to reverse)
- **1a. Anchor = Week Jar on Home.** The jar is the product's metaphor and now the home anchor.
- **1b. (rejected) Anchor = a real photo of food.** Rejected: no stock photography in repo, no external assets, and the jar shows data (one marble per night) rather than decorating.
- **2a. Food-derived per-screen accents under `accent === 'mono'`.** Keeps the existing accent picker as the override.
- **2b. (rejected) Keep ink-only accent.** Rejected: the bar asks for "one accent colour per screen".
- **3a. Onboarding carries a "What's holding you back?" step inside step 1** rather than adding a new step. Two-way in practice (it can move to its own step).
- **3b. (rejected) Adding a 4th step.** More screens without more value; the ask fits under the goal list.

### Two-way doors (easy to swap)
- **4a. `.numeral` display steps 3.5rem / 4.5rem** added to the lock-in test ramp. **4b.** 3rem cap (rejected: numerals too small to be anchors).
- **5a. Pill primary action with inline hint chip.** **5b.** Stacked label + hint (rejected: wrapped to two lines at 390px).
- **6a. Segmented pill switch for Shop views and Plan range.** **6b.** Keep chips (rejected: chips read as filters, not view switches).
- **7a. Cook tab "Coming up" list from the plan.** **7b.** Leave Cook with a single card (rejected: thin page).
- **8a. Showcase promo card on desktop only.** **8b.** Show it on phones too (rejected: pushed the form 600px down).

### Guessed
- Accent mapping of screens to paprika/basil/honey/clay is a design call; easy to re-map in `src/index.css`.
- "Coming up" shows up to 5 future dinners.

## 8. Verification

- Unit tests: 12 files / 90 tests passed in the pass gate (typography lock-in, unslop rules, copy claims, landing offer, onboarding nested boxes / budget / cost / quick start, home, kitchen, app, accessibility).
- Screenshots at 390 × 844 (2×) in both themes: `before/` vs `after3/` kept in the thread scratch (not committed).

## 9. The egg timer on Cook (30 Dec 2026)

`src/components/EggTimer.jsx` — an egg, not a gauge, per the animated-apps recipe ("ask for an object, not an app").

- **Three donenesses:** soft 6 min, jammy 7 min, hard 9 min, chosen with the `.segmented` switch.
- **The object shows the data:** the ring around the egg is the time left; the yolk is the doneness — runny amber for soft, jam for jammy, opaque pale yellow for hard. Nothing is a progress bar.
- **Motion is a spring:** `.egg-yolk-group` wobbles on `cubic-bezier(0.34, 1.56, 0.64, 1)`; the amplitude (`--egg-wobble-amp`) dies as the yolk sets, the cadence quickens while the timer runs, and finishing plays `egg-set`. The global reduced-motion rule stops all of it.
- **Sound:** a two-note Web Audio chime (A5 → B5 sine, 0.18 s apart) with no asset; the context is created lazily inside the click and the whole thing is wrapped in try/catch so jsdom and silent browsers still pass.
- **Accessibility:** `aria-live="polite"` status ("4 minutes left", "Ready. Take it out and crack the top."), `aria-label` on the egg, `aria-pressed` on the doneness switch.
- **Mounted in `CookTab.jsx`** under the "Coming up" list, so it is one tap away from the Cook tab.

## 10. Restyle: the week as a till receipt (30 Dec 2026)

The Captain asked for the "restyle" method — one strong object reference, same data, design the state after the last item.

- **Same data.** `WeekCostCard.jsx` still renders `weekCostSummary(stats, weekPortions, app.plan, dates)` from `PlanTab.jsx`; no new maths, and the 3.5rem `data-testid="week-cost"` figure is unchanged for the resize e2e.
- **One object.** A receipt: a `Forq` header, one line per night with dotted leaders (open nights faint, long dish names get a two-line layout so they never break the leaders), a dashed rule, the ticket rows for Dinners planned / Open nights / Per serving, the week's cost as the total, and a torn bottom edge cut with a CSS mask.
- **After the last item.** When the seventh dinner is planned the receipt does not vanish or go grey: it stays in the window, gets the "Week full" stamp, and leaves "Add week to list" as the one action.

### Decisions added

- **9a. Egg timer lives on the Cook tab, not only inside Cook Mode.** **9b.** (rejected) a generic kitchen timer; **9c.** (rejected) hide it inside Cook Mode until a recipe is started.
- **10a. Receipt object for the Plan week, with a "Week full" stamp.** **10b.** (rejected) keep the Life-Dots card — dots and ticket rows said the same thing twice.

## 11. Verification (30 Dec 2026)

- `npx next build` — exit 0 on openbot-dock with the pass applied.
- ESLint clean on every changed component.
- Lock-in tests: `typography`, `navigation-registry`, `copy-claims`, `onboarding-nested-boxes`, `landing-offer` — 26 tests pass.
- Fresh phone screenshots at 390 × 844 in both themes (`after3/` on the dock) — Home, Plan, Shop, Cook, Recipes; the Cook shot shows the egg timer and the Plan shot the receipt.
