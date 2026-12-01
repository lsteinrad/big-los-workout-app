import { expect, test } from '@playwright/test';
import { getSessionForDate } from '../../src/program';

test.use({ timezoneId: 'UTC' });

test('phone workout fits the viewport and pause, details and resume preserve progress', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByRole('dialog', { name: 'Before you begin' }).getByLabel('Current weight (lb)')).toBeInViewport();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  await expect(page.getByRole('heading', { name: 'Seated band curls' })).toBeVisible();
  await expect(page.getByText('10 reps suggested')).toBeVisible();
  await expect(page.locator('.workout-visual svg')).toBeVisible();
  expect((await page.locator('.workout-visual svg').boundingBox())!.height).toBeGreaterThan(80);
  const checkFits = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
    for (const name of ['Pause', 'Stop workout', 'Mute', 'Instructions & safety']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeInViewport();
    }
  };
  await checkFits();
  await page.screenshot({ path: testInfo.outputPath('compact-workout.png') });
  await page.getByRole('button', { name: 'Instructions & safety' }).click();
  const dialog = page.getByRole('dialog', { name: 'Instructions & safety' });
  await expect(dialog).toContainText('Ten reps are a suggestion');
  await expect(dialog).toContainText('Never rush');
  await expect(dialog).toContainText('chest pain');
  await expect(dialog.getByRole('button', { name: 'Stop workout' })).toBeVisible();
  const paused = await page.getByRole('progressbar').getAttribute('aria-valuenow');
  await page.clock.runFor(10_000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', paused!);
  await dialog.getByRole('button', { name: 'Close instructions' }).click();
  await expect(page.getByText('Paused. Your timer is not running.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resume' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(2_000);
  await expect(page.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow', paused!);
  await checkFits();
  await page.getByRole('button', { name: 'Instructions & safety' }).click();
  await page.getByRole('dialog', { name: 'Instructions & safety' }).getByRole('button', { name: 'Stop workout' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to today' }).click();
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.getByRole('button', { name: 'Instructions & safety' }).click();
  await expect(page.getByRole('dialog', { name: 'Instructions & safety' })).toBeVisible();
});

test('speech announces each movement and optional reps only once, without repeated warnings', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { spoken });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true, value: class { constructor(public text: string) {} },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true, value: { cancel() {}, speak(utterance: { text: string }) { spoken.push(utterance.text); } },
    });
  });
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  const spoken = () => page.evaluate(() => (window as Window & { spoken: string[] }).spoken);
  expect((await spoken()).at(-1)).toBe('Seated band curls, 10 reps.');
  expect((await spoken())).toHaveLength(6);
  await page.clock.runFor(30_000);
  expect((await spoken())).toHaveLength(6);
  await page.clock.runFor(30_000);
  expect((await spoken()).at(-1)).toBe('Seated band chest press, 10 reps.');
});

for (const date of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07']) {
test(`all ${date} intervals keep controls on a small phone screen`, async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.clock.install({ time: new Date(`${date}T10:00:00Z`) });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(5000);
  const timeline = getSessionForDate(date)!.timeline;
  for (const [index, interval] of timeline.entries()) {
    const dimensions = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      viewport: window.innerHeight,
      name: document.querySelector('.live-primary h2')?.textContent,
    }));
    expect(dimensions.height, `${index}: ${dimensions.name}`).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Stop workout' })).toBeInViewport();
    if (index < timeline.length - 1) await page.clock.runFor(interval.durationSeconds * 1000);
  }
});
}

test('animated demonstrations alternate poses and respect reduced motion', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await page.clock.runFor(306_000);
  const start = page.locator('.workout-visual .exercise-illustration__frame--start');
  const end = page.locator('.workout-visual .exercise-illustration__frame--end');
  await expect(start).toHaveCSS('opacity', '1');
  await expect(end).toHaveCSS('opacity', '0');
  await page.clock.runFor(2500);
  await expect(start).toHaveCSS('opacity', '0');
  await expect(end).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(start).toHaveCSS('animation-name', 'none');
  await expect(start).toHaveCSS('opacity', '1');
  await expect(end).toHaveCSS('opacity', '0');
});

test('an older interrupted workout resumes its original program', async ({ page }) => {
  const date = '2026-12-01';
  const now = new Date(`${date}T10:00:00Z`).getTime();
  await page.clock.install({ time: new Date(now) });
  await page.goto('/');
  const original = getSessionForDate(date, 'legacy')!;
  const backup = {
    format: 'workout-backup', version: 1, exportedAt: now, sessions: [], metrics: [],
    snapshot: {
      version: 1, sessionId: `${date}|legacy-test`,
      intervals: original.timeline.map((item, index) => ({ id: String(index), seconds: item.durationSeconds })),
      status: 'running', activeMs: 1_000, intervalIndex: 0, preparationRemainingMs: 0,
      resumePhase: null, lastTickAt: now, gapToleranceMs: 3000, createdAt: now - 6_000,
      startedAt: now - 1_000, endedAt: null, interruptionReason: null,
    },
  };
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(page.getByRole('heading', { name: 'Relaxed breathing' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
});
