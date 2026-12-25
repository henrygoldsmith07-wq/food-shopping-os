# Forq working backlog (continuous improvement loop)

Living file for the repeated review-and-improvement rounds. Each round:
review one area, research reference products, implement, verify, record
in DESIGN.md, then update this list. Append-only for finished rounds;
statuses change in place for open items.

## Current status after the last passes

Shipped and verified (see DESIGN.md for evidence): cook-journey resume,
per-slot servings, per-product minimum stock, Autopilot × servings,
specific menu-slip recipe details, desktop sidebar search, food/recipe
data-quality pass (master rows, brands, alcohol, sugars), 500-line
refactors, the 18 December static intro-site deep specific-design pass,
and the focused-gallery and List-pair follow-ups. Latest full app verify
remains 381 files and 3,909/3,909 tests from the focused-gallery pass.
The generic-shells follow-up has focused 38/38, clean browser audits and
an independent PASS; no complete full-suite pass is claimed for its final
code. The unit-safe pricing and Prices-route pass has focused 116/116 and
an independent PASS; its full run was stopped when superseded, and the
three loaded `vercel-ignore` failures passed 8/8 in isolation afterwards.
All work remains uncommitted on `local-improvements`.

## Open items

| # | Item | Area | Status | Note |
| - | ---- | ---- | ------ | ---- |
| 1 | ~~Phone bottom-chrome pile-up at 390px: global launcher row, floating primary pill and tab bar overlap last rows of scroll content on Recipes, List, Plan~~ | Mobile layout | **Done, round 1** | Claim did not reproduce; ghost text and walkthrough slivers fixed instead |
| 2 | ~~Cook tab header has no title key in `AppHeader`~~ | Cook | **Done, round 2** | Cook and Learn got their own headers; registry test added |
| 3 | Onboarding step-2 split / preference tiles | Onboarding | Parked | Needs step analytics we do not have |
| 4 | Accessibility re-audit of screens touched since a11y-report.md | A11y | Backlog | The 19 Dec add-form repair gives Stock confidence, Amount confidence and Category `role="group"`; focused production axe inside Add details reports 0 violations/0 incomplete at 390px and 1280px. The Due soon staples strip now uses the shared `Glyph` stroke icon with `aria-hidden="true"` instead of rendering raw food emoji; its focused regression and production axe are clean at 390px and 1280px. The 19 Dec min-stock review now opens the existing correction sheet from the warning action instead of offering a `Mark stocked` toggle that cannot clear an automatic minimum; its focused regression and production axe are clean at 390px and 1280px. The broader audit remains open for incomplete contrast checks on existing controls/headings. Evidence: `forq-evidence-2026-12-19-pantry-add-form-groups/`, `forq-evidence-2026-12-19-min-stock-bulk/`, `forq-evidence-2026-12-19-staples-icons/` and `forq-evidence-2026-12-19-min-stock-review-action/`. 24 Dec: axe-core 4.12 on the production build of `bb25343` found 0 WCAG A/AA violations, colour contrast included, on the five bar tabs at 390px and 1280px in light and dark; the profile sheet's five progress bars had no accessible name (`aria-progressbar-name`, 20 nodes) — fixed by naming every Ring and Meter on the profile sheet, naming the other Ring call sites, and hiding unlabelled Meters as decoration (`tests/progressbar-names.test.jsx`) |
| 5 | Receipt/pantry flow review in the running app | Pantry | Backlog | The 19 Dec photo-shelf pass proved and fixed blank-name saving and focus loss. The receipt-validation pass now associates blank names and invalid quantities/prices with their editable fields, preserves focus and clears the state after correction; its focused and related runs passed 116 tests and a local production browser walk passed. The 19 Dec CSV-permission pass now blocks a restricted import before it can show success or clear the draft, with the permission note programmatically associated; its regression and phone/desktop production walks passed. Real photo/OCR, a physical file-picker walk and wider receipt/pantry journeys still need hands-on review. The 19 Dec CSV file-read pass now catches rejected reads, preserves the existing draft, associates a visible error with the file action and textarea, and supports a readable retry. Its real-App regression failed before the fix and passed afterwards; the related four-file run passed 16/16, focused ESLint and both typechecks passed, and the production build generated 21/21 pages. Evidence: `forq-evidence-2026-12-19-pantry-capture-validation/`, `forq-evidence-2026-12-19-receipt-validation-associations/` and `forq-evidence-2026-12-19-receipt-csv-permissions/` |
| 6 | ~~Error and empty states of shop checks and list totals~~ | Shop | **Done, 19 Dec** | FinishShop rejects blank/invalid totals and zero-ticked trips; explicit £0 remains valid. Sticky totals distinguish no-price and partial-price lists. Live-price checks explain offline/no-connection states, label saved results, and announce failures with retry available. Evidence: `forq-evidence-2026-12-19-finish-total/` and `forq-evidence-2026-12-19-live-price-states/` |
| 7 | ~~Static-site gallery length~~ | Intro site | **Done, 18 Dec** | Focused light/dark crops cut rendered phone image height 52.48%; full originals retained |
| 8 | ~~Dense List crop~~ | Intro site | **Done, 18 Dec** | Total/grouping plus a complete row in one figure; the final 254px row crop keeps the app divider off the image edge |
| 9 | ~~Generic loop/FAQ/footer shells~~ | Intro site | **Done, 18 Dec** | Real demo docket, visible £4.50/600 g receipt proof, derived-estimate labels, checkable FAQs, specific CTA and aligned provenance footer; independent PASS |
| 10 | ~~Derived receipt-estimate scaling and label on shopping rows~~ | Shop prices | **Done, 18 Dec** | Unit-safe scaling fails closed on count/weight and package mismatches; demo is 22 estimated + 1 unpriced at £32.64, with manual £9.50 giving £42.14; independent PASS |
| 11 | ~~Direct price-comparison evidence link from the intro FAQ~~ | Intro site | **Done, 18 Dec** | The FAQ opens the real isolated demo at Shop → Prices through an allowlisted route; remount and phone walks passed |
| 12 | ~~320px viewport + 200% text residuals in the pantry: ticket-row leader ~2px overflow, analytics 2-col labels, waste-row Tonight crush, page overflow 332>320~~ | Pantry a11y | **Done, 25 Dec (PR #235)** | Playwright probe of the production build of `6a7bc91`: at 390px + 200% text the sheet's scroll area was 457px wide (the sort select had no `min-w-0`), the ticket rows clipped their figures (15px for a 21px digit) and "By category" was 119px in a 110px column; at 320px + 200% text the document scrolled sideways (351 > 320) — the auto-remove toggle reached 335 and the predicted-waste reason span was crushed to 6px beside the 141px Tonight button. Fixed: sort select `min-w-0`, analytics labels and auto-remove toggle wrap, predicted-waste row wraps (`flex-wrap`, `basis-20`), `.ticket-value { flex-shrink: 0 }` + `.ticket-row { flex-wrap: wrap }`. New e2e test in `tests/e2e/type-resize.spec.js` (sheet scroller, dialog box, clipped text at the project viewport and 320×640) and 3 markup locks in `tests/pantry-large-text.test.jsx`. Remaining at 320px + 200% text: the bottom bar's last tab ends at 325px (Round 16, PR #236) and the List tab behind the sheet reaches 351px. Evidence: `forq-evidence-2026-12-19-pantry-large-text/` |
| 13 | ~~Checked shopping-row name contrast flagged by axe at 390px and 1280px (`opacity-45` behind Finish shop)~~ | Shop a11y | **Done, 19 Dec** | Checked names keep their strike-through but use the existing `--muted` token instead of `opacity-45`; production axe reports 0 violations/0 incomplete at 390px and 1280px in light and dark. Evidence: `forq-evidence-2026-12-19-checked-row-contrast/` |
| 14 | Repository invariant baseline: `ShopTab` is 504 lines by the invariant counter and live regions total 38 against the documented 36 ceiling | Verification | Parked | The `ShopTab` overflow and 37 live regions predate this round; the new `LivePriceCheck` error alert adds one. Needs a focused refactor/policy review, not a silent ceiling increase. |
| 15 | ~~FinishShop total-error alert is not programmatically associated with Total paid~~ | Shop a11y | **Done, 19 Dec** | Blank and invalid total alerts now have a stable ID matched by Total paid's `aria-describedby`, with `aria-invalid` only for field validation. Editing clears the association; the no-ticked-rows alert remains separate. Evidence: `forq-evidence-2026-12-19-finish-shop-associations/` |
| 16 | ~~Minimum-stock rows missing from the pantry bulk low-items action~~ | Pantry / Shop | **Done, 19 Dec** | The bulk action now uses the existing `runningLow()` reader, so a breached “always keep” minimum appears in the count and reaches the shopping list. The new real-flow regression failed before the fix and passes after it; recipe coverage and stored data are unchanged. Evidence: `forq-evidence-2026-12-19-min-stock-bulk/` |
| 17 | ~~Below-minimum rows hidden from Running low and missing a warning explanation~~ | Pantry | **Done, 19 Dec** | The pantry status filters now treat a breached automatic minimum as running low, while recipe availability maths stays unchanged. The existing uncertainty label adds “below minimum”; the regression failed before the fix and passes after it. Evidence: `forq-evidence-2026-12-19-minimum-status/` |
| 18 | ~~Photo-shelf suggestions can save a blank name and lose focus while editing~~ | Pantry capture | **Done, 19 Dec** | Blank names now keep the draft open with an existing-status explanation, field association and disabled save; stable row keys preserve focus and the complete correction. The regression failed before the fix and passes after it; focused production axe is clean at 390px and 1280px. Evidence: `forq-evidence-2026-12-19-pantry-capture-validation/` |
| 19 | ~~Receipt scan validation messages were not associated with their editable fields~~ | Receipt a11y | **Done, 19 Dec** | Blank names and invalid quantities/prices now expose `aria-invalid` and `aria-describedby` through the existing single alert region; corrections clear the state and preserve the draft and focus. Two regressions failed before the fix and pass after it, with 116 focused/related tests and a local production browser walk passing. Evidence: `forq-evidence-2026-12-19-receipt-validation-associations/` |

| 20 | ~~Receipt CSV import showed success and cleared the draft when pantry permission was off~~ | Receipt CSV / permissions | **Done, 19 Dec** | The import now requires shopping and pantry access, explains the restriction through `aria-describedby`, and preserves the CSV without a success state. The regression failed before the fix and passes after it; 59 related tests and phone/desktop production walks passed. Evidence: `forq-evidence-2026-12-19-receipt-csv-permissions/` |

| 21 | ~~A pending sample shelf could overwrite a newer photo choice and survive capture close~~ | Pantry capture | **Done, 19 Dec** | Sample timers now have request identity and cleanup; a newer photo or closed capture cancels pending work and stale callbacks are ignored. Two regressions failed before and pass after; 70/70 tests across seven related files and production browser checks passed. Evidence: `forq-evidence-2026-12-19-pantry-capture-pending-choice/` |

| 22 | ~~Receipt OCR could replace a newer pasted draft or status when an earlier scan settled~~ | Receipt capture | **Done, 19 Dec** | Scan request identity now ignores stale success and error callbacks; newer text, explicit reads, example selection and unmount cancel pending work, with the existing status region explaining a preserved edit. Two regressions failed before and pass after; 45/45 related tests, focused ESLint, both typechecks and the 21/21-page build passed. Evidence: `forq-evidence-2026-12-19-receipt-scan-pending-edit/` |

| 23 | ~~A pending sample plate could overwrite a newer photo choice and survive capture close~~ | Food diary photo capture | **Done, 19 Dec** | Sample timers now have request identity and cleanup; a newer photo or sample and capture unmount cancel pending work, and stale callbacks are ignored. Two real-AppProvider regressions pass after the fix; 41/41 related tests, focused ESLint, both typechecks and the 21/21-page build passed. A valid before-run was not obtained because the earlier attempt hit ENOSPC and isolated reruns hit Windows dependency-copy and resolution limits. Evidence: `forq-evidence-2026-12-19-log-capture-pending-choice/` |

| 24 | ~~Diary loses the packet number after an unknown scan~~ | Food diary | **Done locally, 19 Dec** | “Create a custom food” now opens the shared form with an editable packet number. Save links it to My foods. The next lookup finds the same food. |

| 25 | ~~Repeated count changes multiply a weighed portion twice~~ | Food diary | **Done locally, 20 Dec** | Three 37 g portions now total 111 g. The diary validates weight before logging, keeps meal and time on correction and saves quick entries without a serving. |

| 26 | ~~Quick add accepts negative grams and editing can erase calories~~ | Food diary | **Done locally, 20 Dec** | Adding and editing share a check for positive calories and optional grams. Focus goes to the first error without losing the rest of the draft. A blank stays unknown and an explicit zero stays zero. The weekly total now counts new Quick add entries correctly. |

## Round log

- **Round 1 (19 Dec):** item 1, done with a twist of evidence. The parked
  "pile-up" claim did not reproduce (content clears the chrome: 176px
  padding vs 127px chrome). Two real defects found and fixed instead:
  ghost text through the phone tab bar (blur is off at phone widths, the
  94% glass stayed) — bar now solid on phones, `@supports` fallback for
  no-blur browsers; and the demo walkthrough card letting the launcher
  circles and primary pill peek from behind it — phone clearance raised
  to 8.5rem. Focused suites (33 tests), lint, both typechecks, build
  green; full suite re-run. Evidence: `forq-evidence-2026-12-18/r1-*.png`.
  Item 1 closed.
- **Round 2 (19 Dec):** item 2, done. The measurement arrived (Cook's only
  h1 was the home greeting), so the park expired: `cook` and `learn`
  entries added to `AppHeader`'s `TITLES`, `TITLES` exported, and a
  navigation-registry test now requires every non-home screen to carry
  its own header. Registry 9/9, personalise 15/15, lint, both typechecks,
  build green; live 390px check in `forq-evidence-2026-12-18/r2-cook-header.png`.
- **Static-site deep pass (18 Dec):** one-off owner request for the
  specific-not-generic skill in insane depth. Rebuilt `forq-site/` around
  "The week, itemised": canonical promise, real demo receipt, plan -> buy
  -> waste-less loop, four real light/dark screen pairs, honest FAQs and
  local-only assets. Focused 34/34; full verify 381 files and 3,908/3,908
  tests, lint, both typechecks and build green. Browser audits clean at
  1440/768/390/320, dark, reduced-motion and no-JS (axe not run no-JS).
  Cold review found no proven Floor break but rated media/colour weakest;
  swap test left generic loop/FAQ/footer shells and heavy blur washes out
  receipt detail. Item 7 records the remaining work. Evidence:
  `forq-evidence-2026-12-18-site/`; details in DESIGN.md.
- **Focused-gallery follow-up (18 Dec):** owner invoked the specific-design
  skill again; targeted item 7's full-phone gallery rather than repeating
  the hero pass. Added focused light/dark crops with complete UI boundaries,
  focused alt text/captions, a desktop caption-beside-media layout and a
  phone-height regression. Full originals remain in `forq-site/assets/`;
  exact rectangles are in `forq-site/README.md`. Focused 35/35; full verify
  381 files and 3,909/3,909 tests, lint, both typechecks and build green.
  Rendered phone image height fell 52.48%. Zero overflow/small targets at
  1440/768/390/320; axe zero violations/incomplete on desktop light and
  mobile dark. Keyboard, reduced motion and 200% text passed; no-JS browser
  not rerun. Cold review media 8/10 (was 5/10), no proven Floor break.
  Item 7 closed; item 8 keeps the dense List crop and generic shells open.
  Evidence: `forq-evidence-2026-12-18-gallery/`.
- **List-pair follow-up (18 Dec):** owner invoked the specific-design skill
  again; targeted only item 8's dense List crop. Two real light/dark crops
  now share one figure and caption: total/grouping at 350x220 and a complete
  chicken row at 350x254, with a 12px gap. The first 250px row crop ended
  flush on the app divider, so review drove a 4px recrop before final PASS.
  Focused 35/35; final lint, both typechecks and build green, all 21 static
  pages generated. Full app suite not rerun. Rendered phone image height is
  1,438.55px: 51.55% below the original full screens but 27.63px above the
  previous focused gallery. Zero overflow/small targets at 1440/768/390/320;
  all five dark sources correct; axe zero violations/incomplete on desktop
  light and mobile dark. The 200% root-text and reduced-motion checks passed;
  no-JS/keyboard walks were not rerun and desktop dark was not captured.
  Item 8 closed; generic loop/FAQ/footer shells moved to item 9. Evidence:
  `forq-evidence-2026-12-18-list-pair/`.
- **Generic-shells follow-up (18 Dec):** item 9 closed after independent
  review and evidence-only recrops. The loop now follows the real demo's
  Lemon Chicken Traybake with 2 of 7 nights, chicken need 8, no confirmed
  stock and Buy 8. A visible Demo Market receipt proves £4.50 for 600 g;
  the gallery's separate £27 figure is labelled as a derived estimate.
  The first reviewer caught that distinction being blurred and an overly
  broad provenance claim; both were corrected and pinned by a source-level
  test. FAQs now scope source-and-age claims to price comparison and name
  optional signed-in live retailer checks. The CTA and footer carry the
  same demo provenance. Focused 38/38; normal and 200% text audits at
  1440/768/390/320 found no overflow or small targets; final axe reported
  zero violations/incomplete with 23 passing rule groups on desktop light
  and mobile dark. Keyboard, reduced motion and zero executable scripts
  passed. Independent final PASS, including cleaned evidence crops. Full
  A later full `npm run verify` was stopped when the owner's all-sections
  request superseded it; no complete-suite pass is claimed. Items 10 and 11
  were then implemented and closed as below. Evidence:
  `forq-evidence-2026-12-18-generic-shells/`.
- **Unit-safe prices + Prices route (18 Dec):** items 10 and 11 closed.
  Compatible dimensions alone scale; the demo is 22 estimated + 1 unpriced
  at £32.64 and manual chicken £9.50 gives £42.14. The FAQ opens real Prices
  evidence and route state survives remount. Focused 116/116 across 10 files,
  lint, both typechecks, build and independent PASS (101 pricing probes,
  8 route checks). The full run stopped after 22/384 files under load; three
  `vercel-ignore` failures then passed 8/8 in isolation, so no regression is
  claimed and the complete suite remains unchecked. Evidence:
  `forq-evidence-2026-12-18-price-features/`.
- **Full specific-design pass (current):** all applicable skill sections,
  security and data-integrity fixes first, then accessible feedback, motion,
  navigation and visual evidence. Hands-on pantry/receipt review (item 5)
  and the newer-surface a11y audit (item 4) remain in that pass.
- **Pantry large-text fix (19 Dec, routine round):** closed the proven
  populated-pantry 200% overlap from the pass above. At 412px/200% text the
  audit had failed with 12 clipped nodes (waste-row label and reason,
  bucket date line at 0px, PantryRow freshness/uncertainty lines at 40-53px)
  plus an `aria-prohibited-attr` on the category chips; the probe also found
  the bucket date line collapsed at 320px normal text. Fixed with the
  repo's own patterns: `flex-wrap` + small rem basis on text columns so
  shrink-0 action columns drop below the text only when text doubles,
  `[overflow-wrap:anywhere]` on the mutable lines (WeekStatus pattern), and
  `role="group"` on both chip rows. After: official audit exit 0, both
  scenarios passed, 0 clipped, `aria-prohibited-attr` gone, 390px/100%
  layout pixel-identical, 320px/100% bucket row repaired (was 0px text,
  4px glyph). Focused 15 files 118/118 incl. new
  `tests/pantry-large-text.test.jsx` (6/6), lint clean, both typechecks,
  build 21/21. Inspicado still offline (bot-traffic page) — access limit
  recorded, no coverage claimed. Parked as item 12: 320px+200% residuals
  (16 nodes, page overflow 332>320) need a design decision. Evidence:
  `forq-evidence-2026-12-19-pantry-large-text/`.
- **Shopping-list reorder fix (19 Dec, routine round):** proved a dead
  **Move down** action on the penultimate row. The old callback ran out of
  target IDs. Existing targets stay unchanged; only the penultimate row falls
  back to moving the next row before the current one, so it moves one place
  and the last row still has no Move down action. The new Shift+F10 regression
  failed before the fix and passes after it, covering first, middle, penultimate
  and last rows. Focused file 31/31 and related five-file run 96/96; a
  mixed-aisle simulation preserved 10,080 non-boundary global orders and passed
  5,040 penultimate interleavings. ESLint, both typechecks,
  diff check and production build 21/21 passed. Production-browser walks at
  390px and 1280px confirmed the order, focus return, no overflow or console
  errors, and axe 0 violations/0 incomplete at both widths; all four captures
  were inspected. Inspicado returned its HTTP 503 bot-traffic notice; AnyList,
  Paprika, Mealie and Bring official pages were read directly and are logged
  with coverage limits. Full suite, real screen readers, physical devices and
  other browsers were not run. Evidence: `forq-evidence-2026-12-19-reorder/`.
  Item 12 stays parked for a design decision; item 6 remains the next open
  shop-state review.
- **Finish-shop total validation (19 Dec, routine round):** proved that an
  unpriced checked row started **Total paid** blank and the old button still
  recorded/closed, while `buildShopRecord` turned blank into numeric zero; a
  zero-ticked trip also closed through a no-op. The new regression failed 3/3
  before the fix and passes 3/3 after it. `FinishShop` now keeps the sheet open
  with an inline alert for no ticked rows, blank totals and negative/non-finite
  totals, preserves the entered value, and allows an explicit £0. Related six
  files passed 61/61; focused ESLint, both typechecks, diff check and production
  build 21/21 passed. Production-browser walks at 390px and 1280px confirmed
  blank/negative alerts, correction to £4.25, recorded history, no overflow and
  no runtime/console errors; final captures were inspected. Axe found one
  serious contrast violation on the existing checked-row `opacity-45` name at
  both widths, not on the new alert; item 13 parks that visual/a11y decision
  rather than changing it silently, so no zero-axe claim is made. Inspicado
  returned HTTP 503; direct official AnyList, Mealie, Paprika, Bring and
  Listonic pages were read with access limits recorded. Full suite, real screen
  readers, physical devices and other browsers were not run. Evidence:
  `forq-evidence-2026-12-19-finish-total/`. Item 6 remains open for live-price
  and sticky-total states; item 12 stays parked and item 13 is the new parked
  contrast decision.
- **Live-price connection and error states (19 Dec, routine round):** preserved
  the interrupted pass's `ListTotalBar` edits and verified its three regressions
  rather than duplicating them. The live-price panel was still showing its online
  empty prompt while offline, and its whole-run failure was not announced. Three
  new regressions failed before the fix and pass after it: no-connection and
  offline-mode copy now names the local information that remains available and
  the correct recovery action; saved results are labelled; failures use
  `role="alert"` and leave retry enabled. The related 11-file run passed 102/102;
  after the final offline-action wording correction, the focused three-file run
  passed 15/15. Final focused ESLint, strict TypeScript, diff check and production
  build 21/21 passed; the build also completed normal TypeScript. Fresh production
  browser walks at 390×844 and 1280×900 confirmed the no-connection message,
  disabled check button, mocked 503 alert, enabled retry, no horizontal overflow
  and no page errors; all four final captures were inspected. The only console
  error was the intentional mocked 503. Offline-mode recovery wording has component
  coverage but was not separately walked in the browser. Inspicado returned HTTP
  503 on its homepage and direct Recime URL; official AnyList, Listonic, Mealie,
  Bring, Paprika and List Owl pages were read with links and access limits in
  `forq-evidence-2026-12-19-live-price-states/round.md`. The complete suite, axe,
  real screen readers, physical devices and other browsers were not run. The
  invariant suite still fails on pre-existing `ShopTab` 504 lines and the
  live-region ceiling: 37 regions predated this round and the new error alert makes
  38 against 36; item 14 parks that refactor/policy review. Item 6 is closed;
  item 13 remains the next design decision and item 12 stays parked.
- **Shop price validation (19 Dec, routine round):** proved that AddItem and
  ShoppingListRow accepted negative prices, reducing saved basket totals instead
  of showing an error. The new regressions failed 2/3 before the fix and pass 3/3
  after it. Both inputs now reject negative/non-finite values with an inline alert
  and `aria-invalid`, preserve the typed value, and leave saved state unchanged
  until a valid correction; blank and explicit zero remain valid. The first visual
  pass also caught `3.75` clipped to `.75`, so the normal row price field widened
  from `w-14` to `w-20`. FinishShop's existing alert uses the shared FormError and
  adds no live region. The final correctly rooted run passed 15 files and 147/147
  tests; focused ESLint, strict TypeScript, diff check and production build 21/21
  passed. Fresh production walks at 390×844 and 1280×900 confirmed invalid add/row
  behavior, an unchanged £2.50 total after `-3`, correction to £3.75 with the full
  value visible, axe 0 violations/0 incomplete, no overflow and no browser errors;
  all six final captures were inspected. Inspicado returned HTTP 503 on its
  homepage and direct Recime URL; official AnyList, Listonic, ReciMe, Grocy, Bring,
  Paprika and Mealie pages were read with exact links and access limits in
  `forq-evidence-2026-12-19-price-validation/round.md`. The complete suite, real
  screen readers, physical devices, other browsers, 320px/200% text and a separate
  keyboard walk were not run. Invariants remain 3/5 with the known ShopTab 504-line
  and 38-against-36 live-region failures; item 14 stays parked. Item 13 remains the
  next design decision and item 12 stays parked.
- **Price error associations (19 Dec, routine round):** proved that AddItem and
  ShoppingListRow announced invalid prices but did not programmatically connect the
  alert to its input. The new assertions failed 2/3 before the fix and pass 3/3 after
  it. Optional IDs on `FormError` and `NumberField`, plus per-component `useId` values,
  now expose `aria-describedby` only while the error exists; correction removes the
  association. No visual, saved-price or live-region behavior changed. The related
  10-file run passed 136/136, focused ESLint and both typechecks exited 0, and the
  production build generated 21/21 pages. Fresh 390px and 1280px production walks
  confirmed matching IDs, preserved invalid input and totals, cleared associations,
  axe 0 violations/0 incomplete, no overflow and no browser errors; all six captures
  were inspected. Inspicado returned HTTP 503 on its homepage and direct Recime URL;
  official AnyList, Listonic, Mealie, Grocy, Bring and W3C pages were read with access
  limits in `forq-evidence-2026-12-19-price-error-associations/round.md`. Invariants
  remain 3/5 with only the known item-14 failures. The complete suite, real screen
  readers, physical devices, other browsers, 320px/200% text and a separate keyboard
  walk were not run. Item 15 records the separate FinishShop association follow-up;
  item 13 remains the next design decision and item 12 stays parked.
- **FinishShop error associations (19 Dec, routine round):** closed item 15. The new
  association regression failed before the fix because the total alert had an empty ID;
  it passes after the fix, and the focused file is 5/5. FinishShop now distinguishes
  form-level errors from total-field errors. Blank and invalid total alerts use a stable
  `useId` matched by Total paid's `aria-describedby`, with `aria-invalid` only for field
  validation; editing clears both. The no-ticked-rows alert remains separate and does not
  mark the amount invalid. No visual, saved-total, pantry or live-region behavior changed.
  The related six-file run passed 65/65, focused ESLint and both typechecks exited 0, and
  the production build generated 21/21 pages. Fresh 390x844 and 1280x900 production walks
  confirmed matching IDs, preserved blank/`-2` input, cleared associations on correction,
  a recorded £4.25, no overflow and no browser errors; all eight captures were inspected.
  Sheet axe reported 0 violations/0 incomplete at both widths. Full-page axe still finds
  parked item 13's ticked-row name at 2.99:1 (`opacity-45`); phone also has one incomplete
  contrast check for the existing `1/1 ticked` hint, so no full-page zero-axe claim is made.
  Inspicado's homepage and direct Recime URL returned HTTP 503; official AnyList, Listonic,
  Bring, Mealie, Grocy and W3C ARIA21 pages were read with limits in
  `forq-evidence-2026-12-19-finish-shop-associations/round.md`. Correctly rooted invariants
  remain 3/5 with only the known ShopTab 504-line and 38-against-36 live-region failures.
  The complete suite, real screen readers, physical devices, other browsers, dark appearance,
  320px/200% text and a separate keyboard walk were not run. Item 13 remains the next design
  decision; items 12 and 14 stay parked.
- **Checked-row contrast (19 Dec, routine round):** closed item 13 after the
  skill's non-waivable contrast floor and a fresh W3C check made this a defect
  repair rather than a new visual direction. The regression failed before the
  fix (1 failed, 6 passed) and passes after it (7/7). Checked names retain
  `line-through` and the existing tick button, but use `var(--muted)` instead
  of `opacity-45`; no layout, saved data, price behavior or live region changed.
  The related nine-file run passed 77/77, focused ESLint and both typechecks
  exited 0, and the production build generated 21/21 pages. Correctly rooted
  invariants remain 3/5 with only item 14's known ShopTab 504-line and
  38-against-36 live-region failures.
  Fresh production walks at 390x844 and 1280x900 in light and dark all passed:
  computed name colors were #4d4d55 on #ffffff and #b2b2ba on #17171a,
  opacity 1, with 0 axe violations and 0 incomplete across the full page;
  calculated token contrasts are 8.37:1 and 8.49:1 versus the old 2.99:1.
  Price input survived tick/untick, there was no overflow or browser error,
  and all four captures plus both light quarter-width squint captures were
  inspected. Inspicado homepage and Recime returned HTTP 503; official AnyList,
  Listonic, Bring, Paprika, Mealie, Grocy and W3C pages were read with access
  limits in `forq-evidence-2026-12-19-checked-row-contrast/round.md`. The complete
  suite, real screen readers, physical devices, other browsers, 320px/200% text
  and a separate keyboard walk were not run. Item 12 is the next parked design
  decision; item 14 stays parked.
- **Minimum-stock bulk action (19 Dec, routine round):** closed item 16.
  The new real-flow regression failed before the fix because no bulk button
  existed for Eggs at 4 with a minimum of 6, and passes after it. `PantryView`
  now derives `lowItems` with the existing `runningLow()` reader for the
  button's visibility, count and payload; recipe coverage, filters, stored
  data and the manual-flag behavior are unchanged. The related six-file run
  passed **84/84**, focused ESLint, both typechecks, `git diff --check` and
  the production build (**21/21 pages**) passed. Correctly rooted invariants
  remain **3/5** with only item 14's known `ShopTab` 504-line and
  38-against-36 live-region failures; accessibility **13/13** and typography
  **9/9** passed. Fresh production walks at **390x844** and **1280x900**
  waited for the sheet to close and found the actual `Tick Eggs` control on
  Shop, with no horizontal overflow, page errors or console errors; all four
  final captures were inspected. Axe reported **0 violations** but left
  `aria-prohibited-attr` on three existing PantryAddForm chip groups and
  `color-contrast` on existing controls/headings incomplete. Item 4 carries
  that follow-up, so no clean-axe claim is made. Inspicado's homepage and
  direct Recime URL returned HTTP 503; official Grocy homepage/tutorial,
  Mealie, Paprika, NoWaste, OLIO, AnyList and Bring pages were read with
  exact links and access limits in `forq-evidence-2026-12-19-min-stock-bulk/round.md`.
  No authenticated complete competitor flow or exhaustive coverage is claimed.
  Earlier selector/timing-only browser-script attempts were discarded; the
  final production run is the evidence. The complete suite, real screen
  readers, physical devices, other browsers, dark appearance, 320px/200% text
  and a separate keyboard walk were not run. Item 12 is the next parked design
  decision; item 14 stays parked. Everything remains local and uncommitted.
- **Pantry add-form group semantics (19 Dec, routine round):** repaired the
  add-form portion of item 4 without closing the broader accessibility audit.
  The new real-flow regression failed before the fix with **1 failed, 15 passed**
  because Stock confidence had no accessible group role, then passed **16/16**.
  Stock confidence, Amount confidence and Category now use `role="group"` with
  their existing labels. Chip behavior, the entered name, saved data, layout,
  state handling and live-region count are unchanged. The focused file and the
  related six-file run passed **67/67 tests** in total; focused ESLint, both
  typechecks, `git diff --check` and the production build (**21/21 pages**)
  passed. Invariants remain **3/5** with only item 14's known failures. Fresh
  production walks at **390x844** and **1280x900** confirmed all three group
  names, keyboard selection, a preserved Cheddar draft and the Cheddar added
  success message. Focused axe inside Add details reported **0 violations, 0
  incomplete and 17 passing rule groups** at both widths; there was no page
  overflow or browser error, and both captures were inspected. Inspicado's
  homepage and direct Recime URL returned HTTP 503. Official AnyList, Listonic,
  Bring, Paprika, Mealie, Grocy, NoWaste, OLIO and W3C ARIA in HTML pages were
  read with exact links and limits in `forq-evidence-2026-12-19-pantry-add-form-groups/round.md`.
  No authenticated complete competitor flow or exhaustive coverage is claimed.
  The complete suite, real screen readers, physical devices, other browsers,
  dark appearance, 320px/200% text and a separate full keyboard walk were not
  run. Item 4 stays open for its remaining surfaces and contrast review; item
  12 is the next parked design decision and item 14 stays parked. Evidence and
  the reusable browser script are local; everything remains uncommitted and the
  server is stopped.
- **Due-soon staples icon semantics (19 Dec, routine round):** repaired the
  staples-strip portion of item 4 without changing the suggestion data or add
  action. The new focused regression failed before the fix with **1 failed, 1
  passed** because the button rendered the raw milk emoji character, then passed **2/2**
  after `StaplesSection` switched to the shared `Glyph` stroke icon. The icon is
  decorative (`aria-hidden="true"`), while the food name, cadence, empty state
  and exact `{ name, emoji, qty: '', store }` payload remain unchanged. The
  related six-file run passed **110/110 tests**; focused ESLint, both
  typechecks, `git diff --check` and the production build (**21/21 pages**)
  passed. Correctly rooted invariants remain **3/5** with only item 14's known
  `ShopTab` 504-line and 38-against-36 live-region failures. Fresh production
  walks at **390x844** and **1280x900**, using synthetic history restored through
  Forq's own Restore flow, confirmed the hidden stroke icon, visible cadence,
  keyboard Enter adding Milk, the due suggestion clearing, no overflow and no
  page or console errors. Focused axe reported **0 violations, 0 incomplete and
  5 passing rule groups** at both widths; all four final captures were opened
  and inspected. Inspicado's homepage and direct Recime URL returned HTTP 503;
  official Listonic, AnyList, Bring, Grocy, Paprika, Mealie, NoWaste, OLIO and
  W3C pages were read with exact links and access limits in
  `forq-evidence-2026-12-19-staples-icons/round.md`. The first browser setup
  seeded storage before boot and triggered React hydration error 418; it was
  discarded and replaced by the clean Restore-flow run. The complete suite,
  real screen readers, physical devices, other browsers, dark appearance,
  320px/200% text and a separate full keyboard walk were not run. Item 4 stays
  open for min-stock surfaces and contrast review; item 12 is the next parked
  design decision and item 14 stays parked. Evidence and the final reusable
  browser script are local; everything remains uncommitted and the server is
  stopped. Routine state was read and updated locally; product attempts **1**,
  accepted **1**, rejected **0**, escalated **0**, cost **not measured**.

- **Below-minimum stock review action (19 Dec, routine round):** proved that
  a row below its automatic minimum offered **Mark stocked**, although the
  button only toggled the separate manual flag and left the row low. The new
  real-flow regression failed before the fix with **1 failed, 16 passed**, then
  passed **17/17**. `PantryRow` now uses the shared `belowMinStock()` reader:
  below-minimum quick actions, menu items and the swipe handler open the
  existing correction sheet as **Review stock**, while ordinary rows keep their
  manual toggle. Correcting Eggs from 4 to 6 preserves **Always keep 6** and
  restores the normal manual action; no minimum data model, layout or live
  region was changed. The related eight-file run passed **123/123 tests**;
  focused ESLint, both typechecks, `git diff --check` and the production build
  (**21/21 pages**) passed. The separate invariant file remains **3/5** with
  only item 14's known `ShopTab` 504-line and 38-against-36 live-region
  failures. Fresh production walks at **390x844** and **1280x900** confirmed
  the review label, keyboard Enter opening corrections, both manual-toggle
  directions, no overflow and no browser errors. Focused axe reported **0
  violations, 0 incomplete and 13 passing rule groups** at both widths; all
  four captures were inspected. Inspicado's homepage and direct Recime URL
  returned HTTP 503. Official Grocy, AnyList, Listonic, Bring, Paprika, Mealie,
  NoWaste and OLIO pages were read with exact links and limits in
  `forq-evidence-2026-12-19-min-stock-review-action/round.md`. The first test
  command lacked the local `.bin` link, so Vitest was run directly with Node;
  an intermediate test-harness Escape closed the parent sheet and was discarded
  before the clean run. The complete suite, real screen readers, physical
  devices, other browsers, dark appearance, 320px/200% text, a separate full
  keyboard walk and a separate swipe walk were not run. Item 4 stays open for
  the remaining contrast review; item 12 is the next parked design decision and
  item 14 stays parked. Evidence and the reusable browser script are local;
  everything remains uncommitted and the server is stopped.

- **Below-minimum filter and wording (19 Dec, routine round):** closed item 17.
  A row at Eggs 4 with Always keep 6 was included in the bulk low-stock action
  but disappeared from **Running low**, while its uncertainty line omitted the
  reason for the warning. The new real-flow regression failed before the fix
  with **1 failed, 17 passed** (`visible: false`, `explainsMinimum: false`) and
  passes **18/18** afterwards. `PantryView` now uses `belowMinStock()` for its
  status-filter classification, without changing `pantryAvailability()` or
  recipe quantity maths; `pantryUncertaintyLabel()` appends **below minimum**.
  The related ten-file run passed **155/155 tests**. Focused ESLint, both
  typechecks, `git diff --check` and the production build (**21/21 pages**)
  passed. The separate invariant file remains **3/5** with only item 14's known
  `ShopTab` 504-line and 38-against-36 live-region failures; no live region was
  added. Fresh production walks at **390x844** and **1280x900** confirmed the
  row in Running low, its absence from Confirmed sufficient, restoration through
  Clear filters, the preserved minimum and Review stock action, no overflow and
  no browser errors. Focused axe reported **0 violations, 0 incomplete and 13
  passing rule groups** at both widths; all six captures were inspected.
  Inspicado's homepage and direct Recime URL returned HTTP 503. Official AnyList,
  Listonic, Bring, Grocy, Mealie, NoWaste, OLIO and Paprika pages were read, plus
  Grocy's food tutorial and public Stock overview demo, where the Below min.
  stock amount filter narrowed the demo to two products. Exact links and access
  limits are in `forq-evidence-2026-12-19-minimum-status/round.md`. Two startup-
  only Vitest attempts were discarded before the successful direct Node runs.
  The complete suite, real screen readers, physical devices, other browsers,
  dark appearance, 320px/200% text, a separate full keyboard walk, a separate
  swipe walk and motion-feel verification were not run. Item 12 remains the next
  parked design decision; item 14 stays parked, item 4 remains open for contrast
  review and item 5 for the wider hands-on review. Evidence and the reusable
  browser script are local; everything remains uncommitted and the server is
  stopped. No deploy, push, publish, Notion write or routine change occurred.

- **Photo-suggestion validation and focus (19 Dec, routine round):** closed item 18.
  The new real-flow regression failed before the product edit with **1 failed,
  18 passed**: a blank photo suggestion saved with no explanation, no disabled
  save and no field association. `PantryCapture` now keeps the draft open,
  reuses its existing status region for the error, associates the blank field
  with `aria-invalid` and `aria-describedby`, and disables save until every
  suggestion has a name. Its row key uses the stable `original` identity rather
  than the editable name, so typing no longer remounts the input or drops focus.
  No saved-data model, recogniser, pantry maths or live-region count changed.
  The final focused file passed **19/19**, the related seven-file run **70/70**,
  and the receipt flow **23/23** (112 tests total). Full ESLint, both
  typechecks, `git diff --check` and the production build (**21/21 pages**)
  passed. The separate invariant file remains **3/5** with only item 14's known
  `ShopTab` 504-line and 38-against-36 live-region failures.
  Fresh production walks at **390x844** and **1280x900** confirmed the blank
  error, preserved focus and draft, disabled save, complete `Oat milk`
  correction, successful pantry add, no overflow and no browser errors. Focused
  axe reported **0 violations, 0 incomplete and 15 passing rule groups** at both
  widths; all four captures were inspected. Inspicado's homepage and direct
  Recime URL returned HTTP 503. Official AnyList, Listonic, Bring, Mealie,
  Paprika, NoWaste, OLIO and Grocy pages were read, plus Grocy's public Stock
  overview and Purchase screens; Purchase marks required fields and the tutorial
  calls Name required. Exact links and access limits are in
  `forq-evidence-2026-12-19-pantry-capture-validation/round.md` and `research.md`.
  The complete suite, real screen readers, physical devices, other browsers,
  dark appearance, 320px/200% text, real photo/OCR upload, a separate full
  keyboard walk, a separate swipe walk and motion-feel verification were not run.
  Item 12 remains the next parked design decision; item 14 stays parked, item 4
  remains open for contrast review and item 5 for the wider hands-on review.
  Evidence and the reusable browser script are local; everything remains
  uncommitted and the server is stopped. No deploy, push, publish, Notion write
  or routine change occurred.
- **Receipt validation associations (19 Dec, routine round):** closed item 19.
  Two new real-flow regressions failed before the product edit with **2 failed,
  23 passed** because the receipt errors had no IDs or field associations. After
  the edit, the focused file passed **25/25** and the related seven-file run
  passed **91/91**, for **116 tests**. `ReceiptScan` now gives blank names and
  invalid quantities/prices stable `aria-invalid` and `aria-describedby` state,
  using one shared existing alert wrapper; corrections clear the state while
  preserving the draft and focus. No parser, saved-data, permission or
  live-region count changed. Focused ESLint, both typechecks, diff check and the
  production build (**21/21 pages**) passed. The invariant file remains **3/5**
  with only item 14's known `ShopTab` 504-line and 38-against-36 live-region
  failures. A fresh OpenBot browser walk at **1905x955** confirmed the blank and
  invalid states, focus, corrections and successful local sample save; the
  server was stopped. Inspicado's homepage and Recime URL showed its temporary
  heavy-bot-traffic notice, with the homepage returning HTTP 503. Official
  AnyList, Listonic, Grocy Purchase, NoWaste and Mealie pages were read; Grocy
  supplied the inline required/valid-number reference and no demo form was
  submitted. The complete suite, phone walks, real screen readers, axe, real
  photo/OCR, other browsers, dark appearance, 320px/200% text and full keyboard
  or swipe walks were not run. Item 12 remains the next parked design decision;
  item 14 stays parked, item 4 remains open for contrast review and item 5 for
  the wider hands-on review. Evidence is in
  `forq-evidence-2026-12-19-receipt-validation-associations/`. Everything remains
  local and uncommitted. No deploy, push, publish, Notion write, external send
  or routine change occurred.
- **Receipt CSV permission truthfulness (19 Dec, routine round):** closed item 20.
  A profile with shopping access but pantry editing off could open CSV import,
  see **Imported**, and lose the draft although the shared action saved zero
  shops. The final real-flow regression failed before the product edit with
  **1 failed, 2 passed**, then passed **3/3** afterwards, including both existing
  undo tests. `ReceiptCsvImport` now requires both permissions, disables the
  action, links the explanation with `aria-describedby`, and preserves the CSV
  without a success state. No parser, saved-data model, permission rule or live
  region changed. The related six-file run passed **59/59**; focused ESLint,
  both typechecks, diff check and the production build (**21/21 pages**) passed.
  The invariant file remains **3/5** with only item 14's known failures.
  Fresh production walks at **390x844** and **1280x900** used a synthetic backup
  restored through Settings and confirmed the disabled action, matching
  description, preserved draft, no false success, no overflow and no browser
  errors; both captures were inspected and the server was stopped. Focused axe
  found zero violations at both widths, with one existing desktop contrast
  incomplete on the format paragraph. Inspicado's homepage and direct Recime
  URL returned HTTP 503; official AnyList, Listonic, Grocy Purchase, NoWaste
  and Mealie pages were read with limits in
  `forq-evidence-2026-12-19-receipt-csv-permissions/research.md`. The complete
  suite, real screen readers, physical devices, other browsers, dark appearance,
  320px/200% text, real photo/OCR, the CSV file picker, full keyboard/swipe walks
  and motion-feel verification were not run. Item 12 remains the next parked
  design decision; item 14 stays parked, item 4 remains open for contrast review
  and item 5 for the wider hands-on review. Evidence and the reusable browser
  script are local; everything remains uncommitted. No deploy, push, publish,
  Notion write or external send occurred.
- **Receipt CSV file-read recovery (19 Dec, routine round):** implemented the
  next safe slice of item 5. The new real-App regression failed before the
  product edit because a rejected `file.text()` had no visible error and caused
  an unhandled `read denied` rejection; it passed afterwards. `ReceiptCsvImport`
  now exposes reading and error states, disables the file and import actions
  while reading, associates the error with the file action and textarea using a
  stable ID, preserves the existing CSV on failure, and clears the error after
  a readable retry or manual edit. The parser, saved-data model, permissions,
  import write path and live-region count are unchanged. The related four-file
  run passed **16/16**, focused ESLint and both typechecks passed, and the
  production build generated **21/21 pages**. The complete suite is not green:
  this agent stopped its own stale suite after nearly two hours and 118
  test-file markers, preserving the log outside the repo; the isolated rerun
  again hit the environment case's 30-second timeout and a Windows fork error
  before a complete result, so the environment and analytics failures remain
  unclassified. Inspicado returned HTTP 503 at 15:10 GMT; no reference screen
  is claimed. No real browser file-picker walk, screen reader, physical device,
  independent complete staged-diff review or full-suite pass is claimed. Files:
  `src/components/ReceiptCsvImport.jsx`, `tests/import-undo.test.jsx` and this
  backlog. Everything remains local and uncommitted; the merge wait remains
  open. No deploy, push, publish, merge, Notion write, external send, routine
  change or data deletion occurred. Next: rerun the complete suite when load
  permits, classify the two failures, and exercise a real file picker before
  any merge decision.
- **Receipt CSV browser recovery verification (19 Dec, routine round):** no
  additional product code was justified; this round exercised the repair already
  staged. In the isolated production demo, a browser file-input upload populated
  two rows and a £2.45 one-trip preview without pressing Import. An injected
  rejected `file.text()` kept the existing draft, showed the associated error and
  left Choose file enabled; restoring the native read and choosing the file again
  cleared the error and restored the preview. Desktop and phone captures were
  inspected, with no horizontal overflow in the phone readback. This was not a
  physical OS picker, screen-reader or physical-device test. The new four-file
  Vitest attempt timed out without a final summary, and the new focused ESLint
  attempt hit a Windows fork error, so neither is claimed as a new pass. Earlier
  evidence remains 16/16 related tests, focused ESLint, both typechecks and a
  21/21-page build. Inspicado returned HTTP 503 at 15:41 GMT; no reference screens
  were available. The complete suite, independent staged-diff review and
  environment/analytics failure classification remain open. Next: rerun the
  complete suite when load permits and finish the independent review before any
  merge decision. Evidence: `forq-evidence-2026-12-19-receipt-csv-file-read/round-2026-12-19T15-36.md`.
  No deploy, push, publish, merge, Notion write, external send, routine change or
  data deletion occurred.
- **Receipt CSV pending-read edit preservation (19 Dec, routine round):** proved
  that a slow file read could overwrite a newer manual CSV edit. The new real-App
  regression failed before the product edit with the late Eggs content replacing
  the manual Milk draft, then passed afterwards. `ReceiptCsvImport` now tracks
  manual-edit and file-read versions, ignores stale reads, preserves the newer
  edit and shows an associated explanation when the file is not applied. The
  parser, saved-data model, permissions, import write path and live-region count
  are unchanged. The real-App file passed 5/5 and the related four-file run
  passed 17/17; repository-root focused ESLint, both typechecks, diff checks and
  the production build (21/21 pages) passed. Inspicado returned HTTP 503 at
  15:58 GMT with its heavy-bot-traffic notice, so no reference screens are
  claimed. The complete suite, a fresh browser walk of this race, physical file
  picker, real screen readers, physical devices, other browsers and independent
  complete staged-diff review remain unchecked; the environment and analytics
  failures remain unclassified. Evidence:
  `forq-evidence-2026-12-19-receipt-csv-pending-edit/round-2026-12-19T15-51.md`.
  Next: rerun the complete suite when load permits, classify its failures and
  finish the independent review and browser/file-picker checks before any merge
  decision. The merge wait remains open. No deploy, push, publish, merge, Notion
  write, external send, routine change or data deletion occurred.
- **Environment and analytics suite triage (19 Dec, routine round):** completed
  independent verification work rather than manufacturing a product change.
  Read-only scans covered 614 source files for environment drift and found no
  unregistered variables; the analytics scan covered 612 JS/JSX files and 13
  `recordProductEvent` calls with no disallowed event or property, no
  `list_pasted`, and no missing recorder import. From the repository root, the
  unchanged `env.test.js` and `analytics-contract.test.js` passed **12/12**;
  the three related analytics files passed **19/19**, for **31 focused tests**.
  A non-root working-directory invocation reproduced an analytics `ENOENT`
  because that test reads from `process.cwd()`; two attempted URL-based harness
  edits failed under Vitest and were reverted completely. No product source or
  test file changed in this round, and those discarded attempts are not counted
  as product results. Current code therefore has no reproduced environment or
  analytics contract defect in these checks, but the earlier full-suite timeout
  root cause is not fully classified and no complete-suite pass is claimed.
  Processor load remained **100%** with other agents' builds and tests active,
  so another heavy full-suite run was not started. Inspicado returned HTTP 503
  at 16:30 GMT with its heavy-bot-traffic notice; no reference screens are
  claimed. Evidence: `forq-evidence-2026-12-19-suite-triage/round-2026-12-19T16-24.md`.
  Next: rerun the complete suite from the repository root when load permits and
  finish the independent staged-diff review before any merge decision. The merge
  wait remains open. No deploy, push, publish, merge, Notion write, external
  send, routine change or data deletion occurred.
- **Barcode scan pending-edit preservation (19 Dec, routine round):** proved
  that a slow image scan could replace a newer typed barcode, and that a late
  scan error could replace the newer entry's status. The new real-provider
  regressions failed before the product edit (`11111111` replaced `22222222`,
  and `old scan failed` replaced the preservation message), then passed 2/2.
  `BarcodeAdd` now versions each scan with the existing request counter,
  ignores stale successes and errors, and returns to idle when the shopper
  types during a scan. The newer number and an explanation are kept in the
  existing `role="status"` region; a deliberate resolution clears stale status.
  No parser, catalogue, saved-data, layout or live-region count changed. The
  rooted related run passed **33/33** (invariants 5/5, smart 8/8, shopping
  session 7/7, typography 9/9 and motion floor 4/4). Both typechecks, rooted
  focused ESLint, both diff checks and the production build (**21/21 pages**)
  passed. W3C's [status role guidance](https://www.w3.org/TR/wai-aria-1.2/#status)
  confirms the existing region's implicit polite, atomic announcement.
  A controlled local browser exercise then passed both late-result paths: a
  late success left `22222222` in place, and a late error left `33333333` in
  place; both kept the cancellation explanation and re-enabled scanning. This
  used a mocked detector and synthetic file input, not a physical camera or
  file picker. Inspicado returned HTTP 503 at 16:48 GMT with its heavy-bot-
  traffic notice; no reference screens are claimed. A separate shopping-flow
  rerun could not start its Vitest worker under Windows load, and the alternate
  single-thread attempt timed out; these are environment limits, not passing
  results. An earlier partial run did report the existing shopping-flow file
  31/31, but no clean aggregate run is claimed. The complete suite, real
  camera/native-detector browser walk, physical file picker, physical devices,
  real screen readers, other browsers and independent complete staged-diff
  review remain unchecked. Evidence:
  `forq-evidence-2026-12-19-barcode-pending-edit/round-2026-12-19T17-26.md`.
  Next: rerun the complete suite when load permits, finish independent review,
  and exercise the physical camera/file-picker flows before any merge decision.
  The merge wait remains open. No deploy, push, publish, merge, Notion write,
  external send, routine change or data deletion occurred.
- **Barcode online lookup pending-edit recovery (19 Dec, routine round):** proved
  that typing a newer barcode while the online product lookup was pending left
  its action disabled after the old request settled. The two real-AppProvider
  regressions with deferred mocked fetch failed before the product edit (2/2,
  both retaining `disabled=true`) and pass afterwards. `BarcodeAdd` now clears
  `onlineBusy` on manual edit while the existing request counter invalidates the
  older request. Late success and failure stay out of the newer input and message,
  and the retry action is re-enabled. No parser, catalogue, saved-data, layout or
  live-region change was made. The focused old-and-new barcode run passed 4/4;
  the related seven-file run passed 37/37. Rooted ESLint, both typechecks, both
  diff checks and the production build (21/21 pages) passed. Inspicado returned
  HTTP 503 at 17:44 GMT with its heavy-bot-traffic notice, so no reference screens
  are claimed. The W3C WAI-ARIA status guidance was inspected; no announcement
  was added. The complete suite, a fresh browser walk, real provider/network
  behavior, physical devices, real screen readers, other browsers and independent
  complete staged-diff review remain unchecked. Evidence:
  `forq-evidence-2026-12-19-barcode-online-pending-edit/round-2026-12-19T17-56.md`.
  Next: rerun the complete suite when load permits, finish independent review,
  and exercise the real online and browser flows before any merge decision. The
  merge wait remains open. No deploy, push, publish, merge, Notion write, external
  send, routine change or data deletion occurred.
- **Pantry capture pending-choice preservation (19 Dec, routine round):** proved
  that choosing a photo while the sample shelf timer was pending left the busy
  overlay and then replaced the newer photo choice with sample suggestions;
  closing only the capture also left the timer pending. Two real-AppProvider
  regressions with fake timers failed before the product edit (2/2: busy after
  photo remained true and four suggestion rows appeared; the close case retained
  three timers against a baseline of two) and pass afterwards. `PantryCapture`
  now tracks the sample timer and request identity, cancels pending work for a
  newer photo or capture unmount, and ignores stale callbacks. No recogniser,
  saved-data, permission, layout or live-region change was made. The focused
  run passed 2/2 and the related seven-file run passed 70/70. Rooted ESLint,
  both typechecks and the production build (21/21 pages) passed. A fresh
  isolated-demo production browser walk with a valid synthetic PNG confirmed
  busy false, zero suggestion rows, the photo message preserved and no save,
  both immediately and after the old timer. Screenshots at 390x844 and 1280x900
  were inspected and showed no horizontal overflow. Inspicado's homepage and
  Recime link returned HTTP 503 at 18:04 GMT; Grocy's public stock overview,
  React's effect-cleanup guidance and WCAG 2.2 status-message guidance were
  inspected. The complete suite, physical camera/file picker, real image
  recognition, real screen readers, physical devices, other browsers and
  independent complete staged-diff review remain unchecked. Evidence:
  `forq-evidence-2026-12-19-pantry-capture-pending-choice/`.
  Next: rerun the complete suite when load permits, finish independent review,
  and exercise physical capture flows before any merge decision. The merge wait
  remains open and the routine remains active and unchanged. No deploy, push,
  publish, merge, Notion write, external send, routine change or data deletion
  occurred.
- **Receipt OCR pending-edit preservation (19 Dec, routine round):** closed item
  22. Two real-AppProvider regressions with a deferred native detector failed
  before the product edit: late OCR text replaced the newer `TESCO / MILK`
  draft with `OLD SHOP / OLD ITEM`, and a late `old scan failed` error replaced
  the preservation status. Both pass afterwards. `ReceiptScan` now versions
  each scan, ignores stale success and error callbacks, and cancels pending work
  for newer text, explicit reads, example selection and unmount. A newer edit
  keeps its text and announces `Scan cancelled. Your newer receipt text is
  kept.` through the existing `role="status"` region. No parser, recogniser,
  saved-data, permission, layout or live-region count changed. The related
  five-file run passed **45/45**, including all 25 advanced flows; focused
  ESLint, both typechecks, diff check and the production build (**21/21 pages**)
  passed. Inspicado's homepage and direct Recime URL returned HTTP 503 at
  18:34 and 18:39 GMT with the heavy-bot-traffic notice, so no reference screens
  are claimed. React's official `useEffect` reference and WCAG 2.2 status-message
  guidance were inspected; no new live region was added. The complete suite, a
  fresh browser walk, real photo/OCR and physical file picker, real screen
  readers, physical devices, other browsers and independent complete staged-diff
  review remain unchecked. Evidence:
  `forq-evidence-2026-12-19-receipt-scan-pending-edit/`. Next: rerun the complete
  suite when load permits, finish independent review, and exercise real capture
  flows before any merge decision. The merge wait remains open and the routine
  remains active and unchanged. No deploy, push, publish, merge, Notion write,
  external send, routine change or data deletion occurred.
- **Food diary photo pending-choice preservation (19 Dec, routine round):** closed
  item 23. `PhotoRecognise` now tracks the sample timer and request identity,
  cancels pending work for a newer photo, newer sample or capture unmount, and
  ignores stale callbacks. A newer photo keeps its preview and offline message;
  an old sample can no longer replace them or restore the busy overlay. Two
  real-AppProvider regressions pass after the fix. The related four-file run
  passed **41/41**, including all 25 advanced flows and all five invariant
  checks. Focused ESLint, both typechecks, the source/test diff check and the
  production build (**21/21 pages**) passed. Existing loading, empty and offline
  message UI remains; no recogniser, saved-data, permission, layout or
  live-region change was made. A valid before-run was not obtained: the initial
  attempt hit ENOSPC before tests, and isolated baseline attempts were blocked by
  Windows dependency-copy and module-resolution failures, so no before/after
  failure claim is made. Inspicado's homepage and direct Recime URL returned
  HTTP 503 at 19:26 and 19:29 GMT with the heavy-bot-traffic notice. React's
  official `useEffect` reference and WCAG 2.2 status-message guidance were
  inspected; no new live region was added. The complete suite, a fresh browser
  walk, physical camera/file picker, real image recognition, screen readers,
  physical devices, other browsers and independent complete staged-diff review
  remain unchecked. Evidence: `forq-evidence-2026-12-19-log-capture-pending-choice/`.
  Next: rerun the complete suite when load permits, obtain a clean before/after
  run when the environment allows, finish independent review, and exercise real
  capture flows before any merge decision. The merge wait remains open and the
  routine remains active and unchanged. No deploy, push, publish, merge, Notion
  write, external send, routine change or data deletion occurred.
- **19 Dec, 20:06 GMT round, item 24.** The real diary regression failed before
  the change because no creation sheet opened. An unrecognised code now goes
  straight to the same form as My foods. A late photo result cannot replace a
  newer typed number. Blank, malformed and already assigned numbers leave the
  serving and nutrition intact. Save opens portion selection without adding a
  diary entry. The test logs the chosen serving once and finds it again with
  the exact leading-zero code. Diary, food logic and invariant tests passed
  **50/50**. Focused lint, both type checks and the production build passed.
  The saved-state and backup readers kept all three supported code lengths,
  including leading zeroes, in an in-memory check. See the 20:06 entry in
  [DESIGN.md](DESIGN.md) for sources and limits. Next, check a repeat scan
  after reopening a real, non-demo test kitchen on a phone. The previous
  full run has no final result and recorded failures in env and analytics
  checks. Run the full suite and review all pending changes before merging.
- **20 Dec 2026, 17:15 GMT round, item 25.** Four tests reproduced inflated
  totals for typed and slider weights, clearing the field leaving 1 g, and a
  quick edit crashing on a missing serving. All four passed after the change.
  The ticket shows count, weight per portion and total. Only a valid total
  reaches the diary. The six-file check passed 63/63, including the two
  previously failing environment and analytics checks. Focused lint and
  both type checks passed. See [DESIGN.md](DESIGN.md) for sources and limits.
  Next, confirm weight entry with a phone decimal keypad and a screen reader.
  A complete suite on current work and a review of the wider diff are still
  needed before merge. This run is local only.
  After the slider accessibility edit, the diary, logging, nutrition and
  analytics tests passed again. Two source scans hit the 30-second limit.
  The environment and invariant files passed **14/14** on a separate run
  with a 180-second test timeout. Project settings stayed unchanged.
- **20 Dec 2026, 22:21 GMT round, item 26.** A regression test captured an
  edit sending null calories and -3 g fat to the save handler. The initial
  add test timed out waiting for its worker. After the fix, 61/61 tests
  passed on a shared thread. The add test corrected -2 g protein to 12.5 g,
  saved one 275 kcal row and reopened it with carbs still blank. A browser
  check then caught a valid Quick add making the weekly total show `NaN`.
  The weekly total now uses the diary's sum. The same demo showed 275 kcal
  after adding, 302 after editing and 952 after adding a 650 kcal preset
  for both day and week. Focused lint and both type checks passed.
  The six-file run timed out at worker startup, then passed **113/113**
  on retry, including goals and nutrition. No project timeouts changed.
  [DESIGN.md](DESIGN.md) records sources, scope and limits. Next, verify
  the correction with a phone keypad and spoken screen-reader feedback.
  The old full suite stopped without a final result. The later merge review
  reported a failed dependency audit and three size checks. Keep the merge
  parked pending repairs and fresh verification.
