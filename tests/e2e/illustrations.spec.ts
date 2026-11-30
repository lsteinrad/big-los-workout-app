import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'UTC' });

test('sit-to-stand shows both the seated start and standing phase', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-02T12:00:00Z') });
  await page.goto('/');
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  await expect(page.getByRole('heading', { name: 'Chair sit-to-stands' })).toBeVisible();
  const illustration = page.locator('figure');
  await expect(illustration).toContainText('1. SEATED');
  await expect(illustration).toContainText('2. STAND');
  await expect(illustration).toContainText('begin seated near the front');
  await illustration.screenshot({ path: testInfo.outputPath('sit-to-stand.png') });
});
