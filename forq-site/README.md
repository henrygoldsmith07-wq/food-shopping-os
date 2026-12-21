# forq — intro site

Static landing page for `forq`.

- One `index.html` + icons + local evidence images — no build step, runtime script, external font or third-party asset.
- Vercel project **Root Directory: `forq-site`**, Framework Preset **Other**, no build command, output directory `.` (see `forq-site/vercel.json`).
- Deploys as its own Vercel project, separate from the app: `forq-site/vercel.json` calls `scripts/vercel-ignore.mjs --project forq-site`, which only rebuilds when `forq-site/` itself changes. CI does not deploy it.
- Monochrome stroke icons; the palette is inlined as CSS custom properties in `index.html`, using the app's shared light and dark tokens.
- Brand assets reuse the existing `public/logo.svg` green-ribbon master. `icon.svg`, `icon-192.png`, `icon-512.png` and `og-image.png` are generated from that same artwork; the old speech-bubble mark is not a second brand direction.
- `assets/` holds the full real demo screens captured on 18 December 2026 as light/dark WebP pairs. The full originals are retained for evidence and future recrops.
- The gallery uses the `*-focus.webp` light/dark pairs below. Regenerate each full pair and its focused pair together when the app UI changes; the page states the capture date. `og-image.png` is the 1200×630 social preview.
- Regression checks live in `tests/intro-site.test.js` and `tests/intro-site-design.test.js`: destinations, canonical promise, demo receipt facts, the receipt-versus-honest-price-state distinction, landmarks, local assets, focused image dimensions, dark sources, the rendered phone-height limit, motion and style scales.

### Focused gallery crops

Each rectangle is `left, top, width, height` in pixels against the matching full 390×844 original. Both themes use the same rectangle and were captured at the same scroll position.

| Screen | Left | Top | Width | Height | Kept decision |
| --- | ---: | ---: | ---: | ---: | --- |
| Week | 20 | 128 | 350 | 330 | Next shopping check and tonight’s pantry coverage |
| Plan | 20 | 140 | 350 | 310 | Week cost, seven dinners and ticket rows |
| List total | 20 | 112 | 350 | 213 | Total, By dish grouping and dish header |
| List row | 20 | 324 | 350 | 306 | Complete chicken row with reason, honest count-versus-weight price state, swap action and divider breathing room |
| Cook | 20 | 250 | 350 | 340 | Complete first step, hands-free controls and next instruction |

The two List crops share one figure and caption, with a 12px vertical gap, so the gallery keeps four figures rather than adding a fifth grid item.

### Receipt record versus honest price state

The small-print section shows the actual Demo Market receipt line from `createExampleWeekState`: Chicken thighs, 600 g, £4.50. The list row needs 8 counted thighs, so `rowEstimate` now refuses to cross count and weight. It shows an honest unpriced state and invites a compatible weight or the shopper's own price; it does not show the old derived £27 figure. Counted receipt lines with units are divided back to one before scaling, so the demo's four salmon fillets are £10.80 from the £5.40 two-fillet line. A counted `1 tin` receipt is not silently converted into a 400 ml row: the coconut-milk row falls through to its compatible typical 400 ml tin instead. The resulting demo basket is £32.64 with one unpriced row when using the real refreshed shelf file. `tests/intro-site-design.test.js` derives the stable receipt lines and row states with fake time; the shared test setup intentionally substitutes hand-written typical prices, so the captured total is checked in the browser evidence.

The price FAQ links directly to the existing app route `/?demo=1&shortcut=shop&view=prices`, which opens the isolated demo on Shop → Prices. Unknown views fall back to List and the conditional Stores tool is not exposed by the link.

Links to the app at <https://food-shopping-os.vercel.app/> and to the repository at <https://github.com/henrygoldsmith07-wq/food-shopping-os>.

## Deploy status — needs checking

No host this repo can reach serves this page. The hosts its old config implied
(`forq-site-…projects.vercel.app`, `forq-site.vercel.app`) return 404, and
`forq.vercel.app` is a different project entirely ("Art Class"). The canonical
URL in `index.html` therefore points at the app, and the preview images are
relative, so they resolve wherever the site lands.

If this page is meant to be public, confirm the `forq-site` project exists in
Vercel and is connected to this repository, then point a domain at it and set
the canonical in `index.html` to that domain. Verifying the project itself
needs Vercel credentials — it cannot be confirmed from here.
