// Captures the README screenshots from the PRODUCTION build.
//   npm run build && npm run preview -- --port 4173      (in one terminal)
//   BASE_URL=http://localhost:4173 npm run screenshots   (in another)
// Uses the installed Google Chrome (no browser download) with software WebGL, so the 3D pitch renders.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173';
const OUT = 'docs/screenshots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
});

async function settle(page: import('@playwright/test').Page) {
  await page.goto(`${BASE}/?nohint=1`, { waitUntil: 'load' });
  await page.getByRole('button', { name: /pause replay|play replay/i }).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(9000); // 3D pitch cross-fades in; a couple of alerts have fired
}

// Desktop
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await settle(page);
  await page.getByRole('button', { name: /pause replay/i }).click(); // freeze on a good frame
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/desktop-match-room.png` });
  await ctx.close();
}

// Mobile (390 px)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await settle(page);
  await page.getByRole('button', { name: /pause replay/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/mobile-match-room.png` });

  await page.getByRole('button', { name: /^Cue Radar/ }).click(); // bottom sheet with the alerts
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/mobile-cue-radar.png` });
  await page.getByRole('button', { name: /^Cue Radar/ }).click();

  await page.getByRole('button', { name: /play replay/i }).click();
  await page.getByRole('button', { name: /I'm busy/ }).click(); // Pocket Mode lock screen
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `${OUT}/mobile-pocket-mode.png` });
  await ctx.close();
}

await browser.close();
console.log('screenshots written to', OUT);
