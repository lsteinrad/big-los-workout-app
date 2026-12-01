import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'UTC' });

test('weekly weight is optional, saved, tracked and requested again next week', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByRole('heading', { name: 'Weekly weigh-in' })).toBeVisible();
  await page.locator('.weekly-weigh-in').screenshot({ path: testInfo.outputPath('weekly-weight.png') });
  await expect(page.getByRole('button', { name: 'Begin preparation' })).toBeEnabled();
  await page.getByLabel('Current weight (lb)').fill('300');
  await page.getByRole('button', { name: 'Save weight' }).click();
  await expect(page.getByText('Weight saved on this device.')).toBeVisible();
  await expect(page.getByText('A weight is recorded this week.', { exact: false })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  const tracker = page.getByRole('region', { name: 'Weight tracker' });
  await expect(tracker).toContainText('270 lb');
  await expect(tracker).toContainText('300 lb');
  await expect(tracker).toContainText('30 lb above');
  await tracker.screenshot({ path: testInfo.outputPath('weight-tracker.png') });
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByText('A weight is recorded this week.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Not now' }).click();
  await page.clock.setSystemTime(new Date('2026-12-07T10:00:00Z'));
  await page.clock.runFor(500);
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByRole('heading', { name: 'Weekly weigh-in' })).toBeVisible();
});

test('uses only user-verified band colors and retains them after reload', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByText('No long band color selected.', { exact: false })).toBeVisible();
  await page.getByText('Set up verified band colors').click();
  await page.getByLabel('Band manufacturer').fill('Example bands');
  await page.getByLabel('Selected long band').selectOption('black');
  await page.getByRole('button', { name: 'Save band guidance' }).click();
  await expect(page.getByText('Confirm the colors against', { exact: false })).toBeVisible();
  await page.getByLabel('I checked the selected colors', { exact: false }).check();
  await page.getByRole('button', { name: 'Save band guidance' }).click();
  await expect(page.getByText('Use your selected long band: black', { exact: false })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByText('Use your selected long band: black', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  await expect(page.getByRole('heading', { name: 'Seated band curls' })).toBeVisible();
  await expect(page.locator('.live-band')).toContainText('Long band: black');
  await page.getByRole('button', { name: 'Instructions & safety' }).click();
  await expect(page.getByRole('dialog')).toContainText('If it feels too hard');
});
