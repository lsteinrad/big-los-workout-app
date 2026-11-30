import { expect, test, type Page } from '@playwright/test';
import { getSessionForDate } from '../../src/program';

test.use({ timezoneId: 'UTC' });

async function restoreNearComplete(page: Page, date: string) {
  const session = getSessionForDate(date)!;
  const now = new Date(`${date}T12:00:00Z`).getTime();
  await page.clock.setSystemTime(now);
  await page.clock.runFor(250);
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  const backup = {
    format: 'workout-backup', version: 1, exportedAt: now, sessions: [], metrics: [],
    snapshot: {
      version: 1, sessionId: `${date}|test`, intervals: session.timeline.map((item, index) => ({ id: String(index), seconds: item.durationSeconds })),
      status: 'running', activeMs: 1_798_000, intervalIndex: session.timeline.length - 1,
      preparationRemainingMs: 0, resumePhase: null, lastTickAt: now,
      gapToleranceMs: 3000, createdAt: now - 1_803_000, startedAt: now - 1_798_000,
      endedAt: null, interruptionReason: null,
    },
  };
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(2500);
  await expect(page.getByText('Saved on this device.')).toBeVisible();
}

test('guided recorded counts appear in the final report with matching band notes', async ({ page }, testInfo) => {
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  await page.goto('/');
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
  await restoreNearComplete(page, '2026-12-01');
  await expect(page.getByRole('heading', { name: 'Optional assessment notes' })).toBeVisible();
  await page.getByLabel('Count: 30-second band curls').fill('12');
  await page.getByLabel('Band and grip used (needed for a meaningful comparison)').fill('light band, wide grip');
  await page.getByRole('button', { name: 'Save 30-second band curls' }).click();
  await expect(page.getByText('Saved on this device.')).toHaveCount(2);
  await page.getByRole('button', { name: 'Back to today' }).click();

  await restoreNearComplete(page, '2026-12-29');
  await page.getByLabel('Count: 30-second band curls').fill('15');
  await page.getByLabel('Band and grip used (needed for a meaningful comparison)').fill('light band, wide grip');
  await page.getByRole('button', { name: 'Save 30-second band curls' }).click();
  await expect(page.getByText('Saved on this device.')).toHaveCount(2);
  await page.getByRole('button', { name: 'Back to today' }).click();

  await restoreNearComplete(page, '2027-01-01');
  await expect(page.getByRole('heading', { name: 'Your final assessment' })).toBeVisible();
  await expect(page.getByText('Difference in recorded counts: +3.')).toBeVisible();
  await expect(page.getByText(/not recorded/).first()).toBeVisible();
  await page.getByRole('heading', { name: 'Your final assessment' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('final-report.png') });
  await page.getByLabel('Body weight (optional)').fill('210');
  await page.getByLabel('Weight unit, for example lb or kg').fill('lb');
  await page.getByRole('button', { name: 'Save Body weight' }).click();
  await page.getByRole('button', { name: 'View progress and assessments' }).click();
  await expect(page.getByText(/Body weight — 210 lb/)).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.getByText('Difference in recorded counts: +3.')).toBeVisible();
  await expect(page.getByText(/Body weight — 210 lb/)).toBeVisible();
});
