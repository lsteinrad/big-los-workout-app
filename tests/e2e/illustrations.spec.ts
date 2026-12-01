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

test('standing cardio shows matching illustrations and safe alternatives', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-03T12:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  for (const [index, name] of [
    'Supported standing march', 'Supported side steps', 'Supported standing boxing',
    'Supported step jacks', 'Supported standing hamstring curls',
  ].entries()) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.locator('.instruction')).toContainText('standing is unsafe');
    await page.locator('figure').screenshot({ path: testInfo.outputPath(`standing-${index}.png`) });
    if (index < 4) await page.clock.runFor(60_000);
  }
});

test('lower-body circuit demonstrates supported squats', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-02T12:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(426_000);
  await expect(page.getByRole('heading', { name: 'Supported partial squats' })).toBeVisible();
  await expect(page.locator('figure')).toContainText('bend the knees');
  await page.locator('figure').screenshot({ path: testInfo.outputPath('squat.png') });
});

test('standing finisher retains illustrated guidance and seated alternatives', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(1_266_000);
  await expect(page.getByRole('heading', { name: 'Supported standing knee raises' })).toBeVisible();
  await expect(page.locator('figure')).toContainText('hold a stable chair');
  await expect(page.locator('.instruction')).toContainText('If standing is unsafe, do seated knee lifts');
});
