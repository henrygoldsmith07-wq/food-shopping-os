import { expect, test } from '@playwright/test';

/**
 * The landing page and onboarding at 320px + 200% text.
 *
 * On the production build of a978ea0 at 320px + 200% text:
 *   / pre-hydration launch shell  docScroll 486 — the hidden client-root's
 *     onboarding grid took its auto column from the card's max-content
 *     (454px), `.launch-line-heading` was a fixed 12rem (384px) and the
 *     launch nav's five items kept their min-content width ("List" ended at
 *     325px); the LandingIntro h1 clipped its longest word (278px in 240px).
 *   / onboarding step 1           docScroll 486 — the same grid column; the
 *     showcase h1 "guesswork." is 464px at 72px in a 256px column.
 *   / onboarding step 2           docScroll 476 — the household Stepper
 *     (234px) and the diet chips ("Mediterranean" 274px) overflowed the card.
 *   / onboarding step 3           docScroll 511 — the "Start using Forq"
 *     button's inner row (255px) and the two-column starter grid (text
 *     columns 27px wide) overflowed.
 * Each state now stays inside the viewport: the grid is one minmax(0, 1fr)
 * column, the headings scale with the viewport, rows wrap and long words
 * hyphenate or wrap instead of pushing the page sideways.
 */
const measure = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const clipped = [];
  const overflowing = [];
  const wide = [];
  for (const el of document.querySelectorAll('main *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cls = String(el.className);
    if (r.right > vw + 1) wide.push(`${el.tagName}.${cls.slice(0, 30)}`);
    if (cls.includes('sr-only') || cls.includes('truncate') || cls.includes('line-clamp-')) continue;
    if (el.children.length === 0) {
      // Measure the glyphs themselves: a `.tap` button grows a 44px hit area
      // with a centred ::after, which reads as scrollWidth > clientWidth on a
      // 24px icon button even though its text sits inside the circle.
      const range = document.createRange();
      range.selectNodeContents(el);
      const cut = [...range.getClientRects()].some((g) => g.width > 0 && (g.right > r.right + 1 || g.left < r.left - 1));
      if (cut) clipped.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}"`);
    }
    // A `.tap` hit area or an absolutely positioned badge sits outside the
    // flow on purpose and reads as overflow on its ancestors.
    if (el.children.length > 0 && !el.querySelector('.tap, .absolute, .fixed') && el.scrollWidth > el.clientWidth + 1) {
      overflowing.push(`${el.tagName}.${cls.slice(0, 30)}`);
    }
  }
  return { vw, docScroll: document.documentElement.scrollWidth, clipped, overflowing, wide };
});

test('the pre-hydration launch shell stays inside a 320px viewport at 200% text', async ({ browser }, testInfo) => {
  const baseURL = testInfo.project.use.baseURL || 'http://127.0.0.1:4173';
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  // JavaScript is off, so the 200% root font has to arrive in the HTML.
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const body = (await response.text()).replace('</head>', '<style>html { font-size: 200% !important; }</style></head>');
    return route.fulfill({ response, body });
  });
  await page.goto('/');
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const shell = document.querySelector('.launch-shell');
    const nav = document.querySelector('.launch-nav');
    const h1 = document.querySelector('.launch-shell h1');
    const wide = [...document.querySelectorAll('.launch-shell *')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width && r.height && r.right > vw + 1;
      })
      .map((el) => `${el.tagName}.${String(el.className).slice(0, 30)}`);
    return {
      vw,
      docScroll: document.documentElement.scrollWidth,
      shellScroll: shell.scrollWidth,
      shellClient: shell.clientWidth,
      navScroll: nav.scrollWidth,
      navClient: nav.clientWidth,
      h1Clipped: h1.scrollWidth > h1.clientWidth + 1,
      wide,
    };
  });
  expect(m.docScroll, 'the page scrolls sideways').toBeLessThanOrEqual(m.vw + 1);
  expect(m.shellScroll, 'the launch shell scrolls sideways').toBeLessThanOrEqual(m.shellClient + 1);
  expect(m.navScroll, 'the launch nav scrolls sideways').toBeLessThanOrEqual(m.navClient + 1);
  expect(m.h1Clipped, 'the landing h1 clips its longest word').toBe(false);
  expect(m.wide, 'a launch-shell element ends past the viewport').toEqual([]);
  await context.close();
});

test('the onboarding steps stay inside a 320px viewport at 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Welcome to Forq' })).toBeVisible();
  const check = async (label) => {
    const m = await measure(page);
    expect(m.docScroll, `${label}: the page scrolls sideways`).toBeLessThanOrEqual(m.vw + 1);
    expect(m.wide, `${label}: an element ends past the viewport`).toEqual([]);
    expect(m.clipped, `${label}: text is clipped`).toEqual([]);
    expect(m.overflowing, `${label}: content overflows its box`).toEqual([]);
  };
  await check('step 1 at 100% text');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(400);
  await check('step 1 at 200% text');
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'A little context' })).toBeVisible();
  await page.waitForTimeout(400);
  await check('step 2 at 200% text');
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Choose your first dinners' })).toBeVisible();
  await page.waitForTimeout(400);
  await check('step 3 at 200% text');
});
