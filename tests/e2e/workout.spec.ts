import { test, expect, type Page } from '@playwright/test';
import { getSessionForDate } from '../../src/program';

const startDate = new Date('2026-12-01T12:00:00Z');

async function open(page: Page) {
  await page.clock.install({ time: startDate });
  await page.goto('/');
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
}

async function start(page: Page) {
  await page.getByRole('button', { name: "Start today's workout" }).click();
  await expect(page.getByRole('heading', { name: 'Before you begin' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await expect(page.getByRole('heading', { name: 'Preparation' })).toBeVisible();
}

test.use({ timezoneId: 'UTC' });

test('preparation, interval, pause, refresh interruption, resume, stop and history persist', async ({ page }) => {
  await open(page);
  await start(page);
  await expect(page.getByLabel('Time remaining')).toHaveText('0:05');
  await page.clock.runFor(6000);
  await expect(page.getByRole('heading', { name: 'Easy seated march' })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Workout progress' })).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const paused = await page.getByRole('progressbar').getAttribute('aria-valuenow');
  await page.clock.runFor(10_000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', paused!);
  await page.reload();
  await expect(page.getByText('Paused. Your timer is not running.')).toBeVisible();
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(2000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
  // Wait for the latest IndexedDB transaction before reloading an active workout.
  await expect.poll(async () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('workout-local');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<any>((resolve, reject) => {
      const request = db.transaction('snapshot').objectStore('snapshot').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return value?.activeMs;
  })).toBeGreaterThanOrEqual(3000);
  await page.reload();
  await expect(page.getByRole('status')).toContainText('No unobserved time was counted');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
  await page.clock.runFor(5000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(2000);
  await page.getByRole('button', { name: 'Stop workout' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  const summary = await page.getByText(/of activity recorded as incomplete/).textContent();
  const activeTime = summary?.match(/\d+:\d{2}/)?.[0];
  expect(activeTime).toBeTruthy();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.locator('tbody')).toContainText('Incomplete');
  await expect(page.locator('tbody')).toContainText(activeTime!);
  await page.reload();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.locator('tbody')).toContainText('Incomplete');
});

test('a clock gap interrupts without crediting the gap', async ({ page }) => {
  await open(page);
  await start(page);
  await page.clock.runFor(6000);
  const before = await page.getByRole('progressbar').getAttribute('aria-valuenow');
  await page.clock.fastForward(10_000);
  await expect(page.getByRole('status')).toContainText('No unobserved time was counted');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', before!);
});

test('near-complete restored workout finishes and prevents duplicate completion', async ({ page }) => {
  await open(page);
  const session = getSessionForDate('2026-12-01')!;
  const now = startDate.getTime();
  const backup = {
    format: 'workout-backup', version: 1, exportedAt: now, sessions: [], metrics: [],
    snapshot: {
      version: 1, sessionId: '2026-12-01|completion-test',
      intervals: session.timeline.map((item, index) => ({ id: String(index), seconds: item.durationSeconds })),
      status: 'running', activeMs: 1_798_000, intervalIndex: session.timeline.length - 1,
      preparationRemainingMs: 0, resumePhase: null, lastTickAt: now,
      gapToleranceMs: 3000, createdAt: now - 1_803_000, startedAt: now - 1_798_000,
      endedAt: null, interruptionReason: null,
    },
  };
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'near-complete.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(page.getByRole('status')).toContainText('No unobserved time was counted');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await page.clock.runFor(2500);
  await expect(page.getByRole('heading', { name: 'You showed up.' })).toBeVisible();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page.getByText("Today's workout is complete.", { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: "Start today's workout" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Today's workout is complete.", { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.locator('tbody')).toContainText('Complete');
  await expect(page.locator('tbody')).toContainText('30:00');
});

test('measurements and backup survive refresh and restore', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByLabel('Value', { exact: true }).fill('210');
  await page.getByLabel('Unit or resistance notes (optional)').fill('lb');
  await page.getByRole('button', { name: 'Save measurement' }).click();
  await expect(page.getByText(/Body weight — 210 lb/)).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON backup' }).click();
  const download = await downloadPromise;
  const data = await (await download.createReadStream()).toArray();
  const backup = Buffer.concat(data).toString('utf8');
  expect(JSON.parse(backup).metrics[0]).toMatchObject({ kind: 'Body weight', value: 210, unit: 'lb' });
  await page.reload();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.getByText(/Body weight — 210 lb/)).toBeVisible();
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(backup),
  });
  await expect(page.getByText(/Body weight — 210 lb/)).toHaveCount(1);
  await page.getByLabel('Restore JSON backup (merges records)').setInputFiles({
    name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}'),
  });
  await expect(page.getByRole('alert')).toContainText('Restore failed');
  await expect(page.getByText(/Body weight — 210 lb/)).toBeVisible();
});

test('visual cues work without speech APIs', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
    delete (window as any).speechSynthesis;
    delete (window as any).SpeechSynthesisUtterance;
  });
  await open(page);
  await start(page);
  await page.clock.runFor(6000);
  await expect(page.getByRole('heading', { name: 'Easy seated march' })).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText('Alternate lifting');
  await page.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unmute' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(page.getByText('Paused. Your timer is not running.')).toBeVisible();
});

test('workout remains usable if speech synthesis throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true, value: { cancel() {}, speak() { throw new Error('Speech unavailable'); } },
    });
  });
  await open(page);
  await start(page);
  await page.clock.runFor(6000);
  await expect(page.getByRole('heading', { name: 'Easy seated march' })).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText('Alternate lifting');
});

test('pre-program demonstration is not saved', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-30T12:00:00Z') });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start demonstration' }).click();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await expect(page.getByText('Demonstration · not saved', { exact: false })).toBeVisible();
  await page.clock.runFor(6000);
  await page.getByRole('button', { name: 'Stop workout' }).click();
  await expect(page.getByText('This demonstration does not affect history.')).toBeVisible();
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await expect(page.getByText('No sessions recorded yet.')).toBeVisible();
});

test('installed service worker serves a refresh offline', async ({ page, context }) => {
  await open(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
  await start(page);
  await page.clock.runFor(6000);
  await expect(page.getByRole('heading', { name: 'Easy seated march' })).toBeVisible();
  await page.getByRole('button', { name: 'Stop workout' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
});

test('layout, keyboard navigation and screenshots', async ({ page }, testInfo) => {
  await open(page);
  await page.screenshot({ path: testInfo.outputPath('today.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Progress', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Progress, not perfection.' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const unnamed = await page.locator('button:visible').evaluateAll(buttons => buttons.filter(b => !b.innerText.trim() && !b.getAttribute('aria-label')).length);
  expect(unnamed).toBe(0);
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await start(page);
  await page.clock.runFor(6000);
  await page.screenshot({ path: testInfo.outputPath('workout.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('progressbar', { name: 'Workout progress' })).toBeVisible();
});

test('first exercise displays matching written and illustrated form', async ({ page }, testInfo) => {
  await open(page);
  await start(page);
  await page.clock.runFor(306_000);
  await expect(page.getByRole('heading', { name: 'Seated band curls' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('exercise.png'), fullPage: true });
  await expect(page.locator('figure')).toContainText('Animated start and movement positions');
  await page.getByRole('button', { name: 'Instructions & safety' }).click();
  await expect(page.getByRole('dialog')).toContainText('Exhale on the curl; inhale as you lower.');
  await expect(page.getByRole('dialog')).toContainText('Seated curl: band under both feet');
});

test('a workout does not carry into the next scheduled day', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T23:59:54Z') });
  await page.goto('/');
  await expect(page.getByRole('button', { name: "Start today's workout" })).toBeEnabled();
  await start(page);
  await page.clock.runFor(7_000);
  await expect(page.getByRole('heading', { name: 'Workout stopped.' })).toBeVisible();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await expect(page.getByText(/recorded incomplete rather than carried forward/)).toBeVisible();
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page.getByRole('heading', { name: 'Lower body' })).toBeVisible();
});
