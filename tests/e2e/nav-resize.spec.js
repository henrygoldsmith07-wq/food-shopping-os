import { expect, test } from '@playwright/test';

/**
 * The bottom bar at 200% text on a 320px viewport.
 *
 * The bar tabs' 200% text test (type-resize.spec.js) runs at the project
 * viewports (1280 and 412). At 320px the five flex: 1 items kept their
 * min-content width (min-width: auto), so the last tab ended at 325px —
 * 5px past the viewport — and its label was clipped. The items now shrink
 * (min-width: 0) and the label wraps inside its tab.
 */
test('the bottom bar stays inside a 320px viewport at 200% text', async ({ page }) => {
  await page.addInitScript(() => {
    const stamp = (offset) => {
      const d = new Date(Date.now() + offset * 86400000);
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      return d.toISOString().slice(0, 10);
    };
    localStorage.setItem('forq-state-v2', JSON.stringify({ onboarded: true, name: 'Sam', day: stamp(0) }));
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(600);
  const measure = () => page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="Main navigation"]');
    const vw = document.documentElement.clientWidth;
    const items = [...nav.querySelectorAll('.app-nav-items button')].map((b) => {
      const r = b.getBoundingClientRect();
      return { label: b.textContent.trim(), left: Math.round(r.left), right: Math.round(r.right) };
    });
    const clipped = [...nav.querySelectorAll('span')]
      .filter((el) => el.children.length === 0 && el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.textContent.trim());
    return { vw, navScroll: nav.scrollWidth, navClient: nav.clientWidth, items, clipped };
  });
  const check = async (label) => {
    const m = await measure();
    expect(m.items.length, `${label}: five tabs`).toBe(5);
    for (const item of m.items) {
      expect(item.left, `${label}: ${item.label} starts inside the viewport`).toBeGreaterThanOrEqual(-1);
      expect(item.right, `${label}: ${item.label} ends inside the viewport`).toBeLessThanOrEqual(m.vw + 1);
    }
    expect(m.navScroll, `${label}: the bar scrolls sideways`).toBeLessThanOrEqual(m.navClient + 1);
    expect(m.clipped, `${label}: a tab label is clipped`).toEqual([]);
  };
  await check('project viewport');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(600);
  await check('320px');
});
