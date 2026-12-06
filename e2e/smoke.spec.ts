import { expect, test, type Page } from '@playwright/test';

/** Console errors and uncaught exceptions (failed requests to the font CDNs and to /api are ignored: see below). */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // fonts: offline runs still work with fallback fonts; /api: the static preview has no serverless functions
    if (/fontshare|gstatic|googleapis|\/api\//.test(m.location().url)) return;
    errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

test('loads, tour dismisses, busy toggles, a replay at 16x reaches a new alert, no console errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'CUE', level: 1 })).toBeVisible();
  // The replay shows its final state ("pause") from first paint; it is enabled once it has started.
  await expect(page.getByRole('button', { name: 'Pause replay' })).toBeVisible({ timeout: 45_000 });
  await expect(page.getByLabel('Scoreboard')).toContainText('CSK');

  // First-visit tour can be dismissed
  const tour = page.getByRole('dialog', { name: 'Quick tour' });
  await expect(tour).toBeVisible({ timeout: 20_000 });
  await tour.getByRole('button', { name: 'Skip' }).click();
  await expect(tour).toBeHidden();

  // 16x reaches a NEW alert (cards already on screen don't count)
  const cards = page.locator('section[aria-label="Cue Radar"] li');
  await expect(cards.first()).toBeAttached({ timeout: 30_000 });
  const before = await cards.count();
  await page.getByRole('radio', { name: '16×' }).click();
  await expect.poll(() => cards.count(), { timeout: 90_000, message: 'a new Radar alert should fire' }).toBeGreaterThan(before);

  // I'm busy -> lock screen; I'm back -> catch-up reel; skip -> room again
  await page.getByRole('button', { name: /I'm busy/ }).click();
  const back = page.getByRole('button', { name: "I'm back" });
  await expect(back).toBeVisible({ timeout: 30_000 });
  await back.click();
  await expect(page.getByText('Catch-up')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('button', { name: /I'm busy/ })).toBeVisible();

  expect(errors, 'no console errors').toEqual([]);
});

test('works with no serverless API at all (static preview): the stakes line shows text, no console errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?nohint=1');
  await expect(page.getByRole('button', { name: 'Pause replay' })).toBeVisible({ timeout: 45_000 });
  // stakes line shows text (cache or template) with no API available
  await expect(page.getByLabel('Why this moment matters')).toContainText(/CSK|MI/);
  expect(errors, 'no console errors').toEqual([]);
});
