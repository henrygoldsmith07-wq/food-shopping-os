import { expect, test } from '@playwright/test';

/**
 * The app's own tabs at 320px + 200% text, in a fresh onboarded state.
 *
 * On the production build of dd3dfff at 320px + 200% text the Week tab
 * overflowed the page (docScroll 343) and broke words mid-letter:
 *   - the header's two 2.75rem buttons doubled to 88px each, leaving the h1 a
 *     24px column ("Good evening, Sam" ran 209px wide, one letter per line);
 *   - the "3 days still unplanned" exception was crushed to an 11px column
 *     (46 mid-word breaks) because its "Fill the week" label took 173px;
 *   - the "0/3 complete" summary row needed 244px in a 172px box;
 *   - "Not tonight" (157px) and "Start cooking" could not share a 174px row;
 *   - the "Alternative" label clipped (151px in 94px);
 *   - the AutopilotWeek day rows left the recipe name a 0px column;
 *   - the Week status and Needs attention cards had no gutter at all.
 * Each state now stays inside the viewport: the header wraps its buttons
 * under the title, rows wrap and stack, and the cards sit on the same px-5
 * gutter as the rest of the screen.
 *
 * The Recipes tab at 320px + 200% text on dd3dfff (docScroll 338):
 *   - the recipe grid's single `1fr` column took the card's 298px min-content
 *     (the ticket rows' label + leader + value), so every card ran 58px past
 *     the section;
 *   - the "More recipe tools" panel's 3-column grid (67px columns, 108-122px
 *     labels) and the "Taste match" banner (text column 30px beside the 80px
 *     heart) overflowed when opened;
 *   - the fixed primary action was 16px wide: the two launcher buttons are
 *     `h-12 w-12` (96px each at 200%) and the bar's rem padding-left became
 *     264px.
 * The grid items get min-width: 0 (the locked-in `1fr` track then fits the
 * section), the tools grid is rem-based auto-fit, the banner wraps, and the
 * launchers are fixed 48px with a px-based offset.
 *
 * The card's meta line also clipped at 200% (caught in CI): at 24px semibold
 * "Mediterranean" did not fit the 144px text column (240px card - 24px left
 * padding - 72px `pr-9`). The heart button and the right padding are fixed px
 * now (24px at 8px, `pr-[36px]`), so the column is 180px at 200%, and the
 * name and meta lines can hyphenate and break anywhere.
 *
 * The Plan tab at 320px + 200% text on 71bd338 (docScroll 342):
 *   - the Week/Month chips could not wrap (row sw286 in 261px) and the
 *     prev/next arrows are `h-11 w-11` (88px each at 200%), leaving the
 *     "This week" label 48px for 91px of text;
 *   - the Week cost card's hero figure `text-[2.25rem]` ran 196px in a
 *     174px column ("£0.00"), its seven day dots left 15px cells for 19px
 *     letters (gap-1.5 is 24px at 200%), and its two-button row gave 77px
 *     columns to "Swipe to fill 1" (83px);
 *   - the week templates "Save week" row (sw273 in 182px) and the day
 *     card header ("Night off" ended at 341px) could not wrap, and the
 *     3-column slot grid gave 53px columns to "+ Breakfast" (77px).
 * The arrows are a fixed 44px, the chips, template row and day header wrap,
 * the hero figure clamps to `clamp(1.5rem, 11vw, 2.25rem)`, and the dot and
 * slot rows are rem-based auto-fit so they drop to one column at 200%.
 */
const seed = (page) => page.addInitScript(() => {
  const stamp = (offset) => {
    const d = new Date(Date.now() + offset * 86400000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };
  localStorage.setItem('forq-state-v2', JSON.stringify({ onboarded: true, name: 'Sam', day: stamp(0) }));
});

const measure = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const clipped = [];
  const overflowing = [];
  const wide = [];
  const label = (el) => `${el.tagName}.${String(el.className).slice(0, 40)} "${(el.textContent || '').trim().slice(0, 24)}"`;
  for (const el of document.querySelectorAll('.app-header *, main *')) {
    if (el.closest('details:not([open])')) continue;
    if (el.closest('[class*="overflow-x-auto"]')) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cls = String(el.className);
    if (r.right > vw + 1 || r.left < -1) wide.push(label(el));
    if (cls.includes('sr-only') || cls.includes('truncate') || cls.includes('line-clamp-')) continue;
    // `.tap` grows a 44px hit area with a centred ::after, which reads as
    // overflow on a 24px icon button; the glyph itself is measured below.
    if (cls.includes('tap')) continue;
    if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 1) clipped.push(label(el));
    // A `.tap` hit area or an absolutely positioned badge (the avatar's setup
    // dot) sits outside the flow on purpose and reads as overflow on its
    // ancestors; only in-flow content counts here.
    if (el.children.length > 0 && !el.querySelector('.tap, .absolute, .fixed') && el.scrollWidth > el.clientWidth + 1) overflowing.push(label(el));
  }
  const h1 = document.querySelector('.app-header h1');
  const buttons = [...document.querySelectorAll('.app-header button')].map((b) => {
    const r = b.getBoundingClientRect();
    return `${Math.round(r.width)}x${Math.round(r.height)}`;
  });
  return {
    vw,
    docScroll: document.documentElement.scrollWidth,
    clipped,
    overflowing,
    wide,
    h1Clipped: h1 ? h1.scrollWidth > h1.clientWidth + 1 : false,
    buttons,
  };
});

const checkPage = async (page, label) => {
  const m = await measure(page);
  expect(m.docScroll, `${label}: the page scrolls sideways`).toBeLessThanOrEqual(m.vw + 1);
  expect(m.wide, `${label}: an element ends past the viewport`).toEqual([]);
  expect(m.clipped, `${label}: text is clipped`).toEqual([]);
  expect(m.overflowing, `${label}: content overflows its box`).toEqual([]);
  expect(m.h1Clipped, `${label}: the header title clips`).toBe(false);
  expect(m.buttons, `${label}: the header buttons keep their 44px target`).toEqual(['44x44', '44x44']);
};

test('the Week tab and header stay inside a 320px viewport at 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page);
  await page.goto('/');
  await page.waitForSelector('html[data-forq-ready="true"]', { timeout: 20000 });
  await expect(page.getByText(/Good (morning|afternoon|evening), Sam/)).toBeVisible();
  await checkPage(page, 'Week at 100% text');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(500);
  await checkPage(page, 'Week at 200% text');
  await page.locator('details.home-more > summary').click();
  await page.waitForTimeout(400);
  await checkPage(page, 'Week with Explore more open at 200% text');
});

test('the Recipes tab stays inside a 320px viewport at 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page);
  await page.goto('/');
  await page.waitForSelector('html[data-forq-ready="true"]', { timeout: 20000 });
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Recipes', exact: true }).click();
  await expect(page.locator('.recipe-grid')).toBeVisible({ timeout: 15000 });
  await checkPage(page, 'Recipes at 100% text');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(500);
  await checkPage(page, 'Recipes at 200% text');
  await page.locator('details summary', { hasText: 'More recipe tools' }).click();
  await page.waitForTimeout(400);
  await checkPage(page, 'Recipes with More recipe tools open at 200% text');
});

test('the Plan tab stays inside a 320px viewport at 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page);
  await page.goto('/');
  await page.waitForSelector('html[data-forq-ready="true"]', { timeout: 20000 });
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Plan', exact: true }).click();
  await expect(page.locator('[data-testid="week-cost"]')).toBeVisible({ timeout: 15000 });
  await checkPage(page, 'Plan at 100% text');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(500);
  await checkPage(page, 'Plan at 200% text');
});
