# Build checklist — the recurring miss classes

Every change runs this before a PR is opened. If a class fails, fix it or
justify it in the PR body; do not re-review by eye what a check can prove.

    npm run check:misses

That runs the guard suites (typography ramp, 500-line files, live-region cap,
unslop rules) and `scripts/check-misses.mjs` (the static checks below).

## Classes and where each is caught

| Miss class | Caught by | Notes |
| --- | --- | --- |
| Component renders in its own test but is never mounted | `scripts/check-misses.mjs` (`unmounted-component`) | Known exceptions live in `ALLOW` in the script with a reason. |
| Colour literal that only works in light mode | `scripts/check-misses.mjs` (`light-only-colour`) | Bare `#rrggbb` in `src/components`; `var(--x, #hex)` fallbacks are fine. |
| Fixed-column grid that overflows at 320px + 200% text | `tests/e2e/app-tabs-resize.spec.js` + advisory list from the script | New grids use rem-based `repeat(auto-fit, minmax(min(…), 1fr))`. |
| Off-ramp text size or arbitrary rounding | `tests/typography.test.js` | Sizes come from the locked ramp. |
| Extra live region over the cap | `tests/invariants.test.js` | `role="status"`/`aria-live` count is capped. |
| Eyebrow above an h1 | removed in AppHeader (29 Dec) | Keep titles as the only heading label. |

## Add a class when it recurs

When a defect ships, add its detection here (or to a guard test) in the same
round that fixes it, so the next round cannot ship it again.
