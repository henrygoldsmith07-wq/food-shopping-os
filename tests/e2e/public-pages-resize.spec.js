import { expect, test } from '@playwright/test';

/**
 * The public pages at 320px + 200% text.
 *
 * None of these pages needs an account, so they are the first thing a
 * visitor with large text sees. On the production build of 5b93a16 at
 * 320px + 200% text:
 *   /pricing         335px wide — the two plan cards sat in an auto-sized
 *                    grid column (295px, sized by the "Tell us what you
 *                    would pay" link) and the FAQ clipped "Household".
 *   /demo            403px wide — the 72px h1 clipped "shopping" (363px
 *                    in a 240px box).
 *   /reset-password  336px wide — the 56px h1 clipped "password".
 * Each page now keeps its headings inside the viewport and wraps long
 * words instead of overflowing.
 */
const PAGES = [
  { path: '/pricing', heading: 'Free to plan your week.' },
  { path: '/demo', heading: 'Try a sample week of meals, shopping and pantry' },
  { path: '/reset-password', heading: 'Choose a new password' },
];

const measure = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const clipped = [];
  const overflowing = [];
  for (const el of document.querySelectorAll('main *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cls = String(el.className);
    if (cls.includes('sr-only') || cls.includes('truncate') || cls.includes('line-clamp-')) continue;
    if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 1) {
      clipped.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}"`);
    }
    if (el.children.length > 0 && el.scrollWidth > el.clientWidth + 1) {
      overflowing.push(`${el.tagName}.${cls.slice(0, 30)}`);
    }
  }
  return { vw, docScroll: document.documentElement.scrollWidth, clipped, overflowing };
});

for (const { path, heading } of PAGES) {
  test(`${path} stays inside a 320px viewport at 200% text`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    const check = async (label) => {
      const m = await measure(page);
      expect(m.docScroll, `${label}: the page scrolls sideways`).toBeLessThanOrEqual(m.vw + 1);
      expect(m.clipped, `${label}: text is clipped`).toEqual([]);
      expect(m.overflowing, `${label}: content overflows its box`).toEqual([]);
    };
    await check('100% text');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await page.waitForTimeout(400);
    await check('200% text');
  });
}
