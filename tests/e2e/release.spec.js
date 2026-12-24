import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const onboard = async (page, name = 'Ada') => {
  await page.goto('/');
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Start using Forq' }).click();
  // The app lands on the Week screen — the greeting lives there.
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.getByText(new RegExp(`Good (morning|afternoon|evening), ${name}`))).toBeVisible({ timeout: 15000 });
};

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('onboards, navigates by keyboard and opens an accessible sheet', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /^You — profile/ }).click();
  const goals = page.getByRole('button', { name: /^Maintenance 2,200/ });
  await goals.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Goals & targets' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(goals).toBeFocused();
});

test('form controls never trigger iOS focus zoom', async ({ page }) => {
  const fontSize = (locator) => locator.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

  await expect(page.getByLabel('Your name')).toBeVisible();
  expect(await fontSize(page.getByLabel('Your name'))).toBeGreaterThanOrEqual(16);

  await onboard(page);
  // exact: the nav button is "Recipes", but Home's empty-pantry button also
  // CONTAINS the word ("...what recipes need.") and a bare name match hits both.
  await page.getByRole('button', { name: 'Recipes', exact: true }).click();
  expect(await fontSize(page.getByLabel('Search recipes'))).toBeGreaterThanOrEqual(16);
});

test('ships recognisable content before the client bundle boots', async ({ request }) => {
  const response = await request.get('/');
  const html = await response.text();
  expect(html).toContain('class="launch-shell"');
  expect(html.indexOf('class="launch-shell"')).toBeLessThan(html.indexOf('class="client-root"'));
});

test('keeps detailed diary totals progressively disclosed', async ({ page }) => {
  await onboard(page);
  // Log left the bar in the list-first nav; the command palette still finds it.
  await page.keyboard.press('Control+k');
  await page.getByLabel('Search Forq').fill('Open food diary');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Calories remaining')).toBeVisible();
  const disclosure = page.getByText('Macros, nutrients and weekly progress');
  await expect(disclosure).toBeVisible();
  await expect(page.getByText('Protein', { exact: true })).toBeHidden();
  await disclosure.click();
  await expect(page.getByText('Protein', { exact: true })).toBeVisible();
});

test('honours increased contrast and forced system colours', async ({ page }) => {
  await onboard(page);

  await page.emulateMedia({ contrast: 'more' });
  expect(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)).toBe(true);
  const increased = await page.locator('.card').first().evaluate((element) => ({
    borderWidth: parseFloat(getComputedStyle(element).borderTopWidth),
    line: getComputedStyle(document.documentElement).getPropertyValue('--line').trim(),
    ink: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),
  }));
  expect(increased.borderWidth).toBeGreaterThanOrEqual(2);
  expect(increased.line).toBe(increased.ink);

  await page.emulateMedia({ contrast: 'no-preference', forcedColors: 'active' });
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
  const forced = await page.getByRole('button', { name: 'Week', exact: true }).evaluate((element) => ({
    adjustment: getComputedStyle(element).forcedColorAdjust,
    background: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
    foreground: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),
  }));
  expect(forced.adjustment).toBe('none');
  expect(forced.background).toBe('Canvas');
  expect(forced.foreground).toBe('CanvasText');
});

test('exports and restores a complete backup from first run', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /^You — profile/ }).click();
  const profile = page.getByRole('dialog', { name: 'You' });
  await profile.getByRole('button', { name: 'Settings' }).click();
  const settings = page.getByRole('dialog', { name: 'Settings' });
  const downloadPromise = page.waitForEvent('download');
  await settings.getByRole('button', { name: 'Export' }).click();
  const download = await downloadPromise;
  const backup = await download.path();

  await page.getByRole('button', { name: 'Reset app' }).click();
  await page.getByRole('button', { name: 'Tap to confirm' }).click();
  await expect(page.getByText('Welcome to Forq')).toBeVisible();

  await page.getByLabel('Restore Forq backup').setInputFiles(backup);
  await expect(page.getByText('Ada', { exact: true })).toBeVisible();
  await expect(page.getByText('Welcome to Forq')).toHaveCount(0);
});

test('preserves corrupt storage and offers recovery', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('forq-state-v2', '{broken'));
  await page.reload();

  await expect(page.getByText('Saved data needs attention')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download original data' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('forq-state-v2'))).toBe('{broken');
});

test('home, recipes and Guidance have no automatically detectable accessibility violations', async ({ page }) => {
  await onboard(page);
  for (const screen of ['Today', 'Recipes']) {
    // exact: the nav button is "Recipes"; Home's empty-pantry button also
    // contains the word, and a bare match resolves to two buttons.
    if (screen !== 'Today') await page.getByRole('button', { name: screen, exact: true }).click();
    await page.waitForTimeout(400);
    await page.evaluate(() => document.getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
      .forEach((animation) => animation.finish()));
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${screen}: ${JSON.stringify(results.violations, null, 2)}`).toEqual([]);
  }
  await page.getByRole('button', { name: 'Guidance — what matters now' }).click();
  const guidance = page.getByRole('dialog', { name: 'Guidance' });
  // The sheet's panels load lazily; on a cold device they can trail the
  // dialog itself by more than the default 5s.
  await expect(guidance.getByText('What matters now')).toBeVisible({ timeout: 15000 });
  await guidance.evaluate((element) => { element.dataset.axeTarget = 'guidance'; });
  const results = await new AxeBuilder({ page }).include('[data-axe-target="guidance"]').analyze();
  expect(results.violations, `Guidance: ${JSON.stringify(results.violations, null, 2)}`).toEqual([]);
});

test('privacy disclosure is reachable and accessible without an account', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /^You — profile/ }).click();
  const profile = page.getByRole('dialog', { name: 'You' });
  await profile.getByRole('button', { name: 'Settings' }).click();
  const settings = page.getByRole('dialog', { name: 'Settings' });
  await settings.getByRole('button', { name: 'Privacy, storage & deletion' }).click();

  // One layer: the disclosure expands inside the Settings sheet, never a
  // second dialog stacked on top of it.
  await expect(page.getByRole('dialog')).toHaveCount(1);
  const panel = settings.locator('[data-privacy-panel]');
  await expect(panel.getByText('Stored on this device')).toBeVisible();
  await expect(panel.getByText('Stored on Forq’s servers after sign-in')).toBeVisible();
  await expect(panel.getByText('Transmitted when you choose a service')).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Delete server household' })).toBeDisabled();
  await panel.evaluate((element) => { element.dataset.axeTarget = 'privacy'; });
  const results = await new AxeBuilder({ page }).include('[data-axe-target="privacy"]').analyze();
  expect(results.violations).toEqual([]);
});

/**
 * Turn on one of the optional tools, the way the Add tools panel does.
 *
 * Several features are behind progressive disclosure and simply do not render
 * until their tool is enabled, so a test that asserting their copy has to turn
 * the tool on first — otherwise it is asserting against a product decision
 * rather than a bug. The toggle is driven through the UI, because the
 * canonical store boots from IndexedDB: a localStorage patch written before
 * boot is migrated, not adopted as the live record, so patching storage no
 * longer changes what the app sees.
 */
const enableTool = async (page, toolId, toolLabel) => {
  await page.getByRole('button', { name: 'Guidance — what matters now' }).click();
  const guidance = page.getByRole('dialog', { name: 'Guidance' });
  await guidance.getByRole('button', { name: 'Tools', exact: true }).click();
  await guidance.getByRole('button', { name: 'Add tools', exact: true }).click();
  await guidance.getByRole('switch', { name: `Enable ${toolLabel}` }).click();
  await expect(guidance.getByRole('switch', { name: `Disable ${toolLabel}` })).toBeVisible();
  await page.keyboard.press('Escape');
};

test('exposes collaboration and calendar planning controls', async ({ page }) => {
  await onboard(page);
  // Coach access lives behind the 'coach' tool and is off for new users.
  await enableTool(page, 'coach', 'Coach links');
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.getByText(/Good (morning|afternoon|evening), Ada/)).toBeVisible({ timeout: 15000 });

  await page.getByRole('button', { name: 'Plan', exact: true }).click();
  await expect(page.getByRole('button', { name: /Find busy evenings/i })).toBeVisible();

  await page.getByRole('button', { name: /^You/ }).click();
  const profile = page.getByRole('dialog', { name: 'You' });
  await profile.getByText('Just you', { exact: true }).click();

  const family = page.getByRole('dialog', { name: 'Family' });
  await family.getByText('Sharing', { exact: true }).click();
  await expect(family.getByText('Coach or trainer access')).toBeVisible();
  // Without FORQ_COACH_SHARES_ENABLED (this preview build) the panel says the
  // server lacks it instead of showing a form that would 403 (docs/SCOPE.md).
  await expect(family.getByText(/read-only, revocable link|Coach links are not enabled on this server/i)).toBeVisible();

  await family.getByText('Activity', { exact: true }).click();
  await expect(family.getByText('Server audit trail')).toBeVisible();
});

test('reopens offline after the service worker is ready', async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.getByText(/Good (morning|afternoon|evening), Ada/)).toBeVisible({ timeout: 15000 });
});
