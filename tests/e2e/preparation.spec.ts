import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'UTC' });

test('previews today and any calendar day without starting a workout', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Preview today's workout" }).click();
  const preview = page.getByRole('dialog', { name: 'Seated upper body' });
  await expect(preview).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close workout preview' })).toBeFocused();
  await expect(preview).toContainText('Seated upper body');
  await expect(preview).toContainText('light resistance band');
  await expect(preview).toContainText('Primary circuit · 15 minutes');
  await expect(preview).toContainText('30 seconds movement / 30 seconds recovery');
  await expect(preview).toContainText('Seated band curls');
  await expect(preview).toContainText('Cooldown · 5 minutes');
  await preview.screenshot({ path: testInfo.outputPath('today-preview.png') });
  await page.getByRole('button', { name: 'Close workout preview' }).click();
  await expect(page.getByRole('button', { name: "Preview today's workout" })).toBeFocused();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  const recovery = page.getByRole('button', { name: /2026-12-07: Chair Tai Chi recovery/ });
  await recovery.focus();
  await page.keyboard.press('Enter');
  const recoveryPreview = page.getByRole('dialog', { name: 'Chair Tai Chi recovery' });
  await expect(recoveryPreview).toBeVisible();
  await expect(recoveryPreview).toContainText('Chair Tai Chi · 15 minutes');
  await expect(recoveryPreview).toContainText('Gentle mobility · 5 minutes');
  await expect(recoveryPreview).toContainText('yoga mat (optional for mobility)');
  await recoveryPreview.screenshot({ path: testInfo.outputPath('recovery-preview.png') });
  const pageScroll = await page.evaluate(() => window.scrollY);
  await recoveryPreview.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(page.getByRole('button', { name: 'Close workout preview' })).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
  await expect(recoveryPreview).toContainText('Cooldown · 5 minutes');
  await page.keyboard.press('Escape');
  await expect(recoveryPreview).toHaveCount(0);
  await expect(recovery).toBeFocused();
  await page.getByRole('button', { name: /2026-12-22: Lower body/ }).click();
  await expect(page.getByRole('dialog', { name: 'Lower body' })).toContainText('45 seconds movement / 15 seconds recovery');
  await page.getByRole('button', { name: 'Close workout preview' }).click();
  await expect(page.getByText('No sessions recorded yet.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin preparation' })).toHaveCount(0);
});

test('downloads a weekday reminder with a 30-minute calendar alert', async ({ page }) => {
  await page.goto('/');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download weekday calendar reminders' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('big-los-weekday-reminders.ics');
  const file = await download.path();
  expect(file).toBeTruthy();
  const calendar = await readFile(file!, 'utf8');
  expect(calendar).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=20270101T100000');
  expect(calendar).toContain('TRIGGER:-PT30M');
  await expect(page.getByText(/enable calendar notifications/)).toBeVisible();
});
