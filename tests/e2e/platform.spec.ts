import { expect, test } from '@playwright/test';

test('platform details persist, survive legacy restore, and never enable use', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  await page.goto('/');
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByText('Vibration platform safety details').click();
  await page.getByLabel('Manufacturer', { exact: true }).fill('Example maker');
  await page.getByLabel('Model', { exact: true }).fill('Example model');
  await page.getByLabel('Actual user weight').fill('120');
  await page.getByLabel('Device rated capacity').fill('100');
  await expect(page.getByRole('alert')).toContainText('exceeds');
  await page.screenshot({ path: testInfo.outputPath('platform.png') });
  await page.getByLabel('Manual source').fill('Manual edition 1');
  await page.getByLabel('Manufacturer limits').fill('Only settings from the device manual');
  await page.getByLabel(/I attest that I reviewed/).check();
  await page.getByLabel(/I attest that a clinician/).check();
  await page.getByRole('button', { name: 'Save configuration' }).click();
  await expect(page.getByText('Configuration saved. The platform remains unavailable.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByText('Vibration platform safety details').click();
  await expect(page.getByLabel('Manufacturer', { exact: true })).toHaveValue('Example maker');
  await expect(page.getByRole('alert')).toContainText('exceeds');
  const legacy = { format: 'workout-backup', version: 1, exportedAt: Date.now(), sessions: [], metrics: [], snapshot: null };
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'legacy.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy)),
  });
  await expect(page.getByLabel('Manufacturer', { exact: true })).toHaveValue('Example maker');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON backup' }).click();
  const download = await downloadPromise;
  const data = await (await download.createReadStream()).toArray();
  const backup = JSON.parse(Buffer.concat(data).toString('utf8'));
  expect(backup.version).toBe(3);
  expect(backup.platformSafetyConfiguration).toMatchObject({ manufacturer: 'Example maker', userWeight: 120, ratedCapacity: 100 });
  await page.getByRole('button', { name: 'Delete saved configuration' }).click();
  await expect(page.getByLabel('Manufacturer', { exact: true })).toHaveValue('');
  await expect(page.getByText(/Platform unavailable: device-specific information/)).toBeVisible();
});
