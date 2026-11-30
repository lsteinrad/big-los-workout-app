import { expect, test } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { exercises, getSessionForDate } from '../../src/program';

test.skip(process.env.RUN_REALTIME_WORKOUT !== '1', 'Run explicitly: this test takes over 30 minutes in real time.');

test('real-time workout timeline runs continuously for 30 minutes', async ({ page }, testInfo) => {
  test.setTimeout(1_900_000);
  await page.goto('/');
  const demo = page.getByRole('button', { name: 'Start demonstration' });
  const regular = page.getByRole('button', { name: "Start today's workout" });
  await expect(demo.or(regular)).toBeEnabled();
  const isDemo = await demo.isVisible();
  const date = isDemo ? '2026-12-01' : await page.evaluate(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const session = getSessionForDate(date);
  if (!session) throw new Error('No current prescription or demonstration is available on this calendar date.');
  await (isDemo ? demo : regular).click();
  await page.evaluate(() => {
    const state = window as Window & { workoutObservations?: { at: number; active: number; title: string; }[] };
    state.workoutObservations = [];
    window.setInterval(() => {
      const progress = document.querySelector('[aria-label="Workout progress"]');
      const heading = document.querySelector('.workout-layout h2');
      if (progress && heading) {
        state.workoutObservations!.push({
          at: Date.now(),
          active: Number(progress.getAttribute('aria-valuenow')),
          title: heading.textContent ?? '',
        });
      }
    }, 1000);
  });
  const start = Date.now();
  await page.getByRole('button', { name: 'Begin preparation' }).click();
  await expect(page.getByRole('heading', { name: 'You showed up.' })).toBeVisible({ timeout: 1_850_000 });
  const elapsedMs = Date.now() - start;
  const samples = await page.evaluate(() => (window as Window & {
    workoutObservations: { at: number; active: number; title: string; }[];
  }).workoutObservations);
  const timeline = session.timeline.map(interval => ({
    start: interval.startSeconds,
    end: interval.startSeconds + interval.durationSeconds,
    expected: interval.kind === 'rest' ? 'Recovery' : interval.exerciseId
      ? exercises[interval.exerciseId].name : interval.label ?? 'Workout',
  }));
  const missed = timeline.filter(interval => !samples.some(sample =>
    sample.active >= interval.start && sample.active < interval.end && sample.title === interval.expected));
  const result = {
    kind: isDemo ? 'demonstration' : 'prescribed session',
    date, start: new Date(start).toISOString(), elapsedMs,
    totalIntervals: timeline.length, observedSamples: samples.length,
    missedIntervals: missed, lastActiveSeconds: samples.at(-1)?.active,
    note: 'Unattended browser timeline; no person exercised and no clinical assessment was performed.',
  };
  await writeFile(testInfo.outputPath('realtime-result.json'), JSON.stringify(result, null, 2));
  await page.screenshot({ path: testInfo.outputPath('realtime-complete.png') });
  expect(elapsedMs).toBeGreaterThanOrEqual(1_803_000);
  expect(elapsedMs).toBeLessThan(1_820_000);
  expect(missed).toEqual([]);
  expect(samples.at(-1)?.active).toBeGreaterThanOrEqual(1798);
  if (isDemo) {
    await expect(page.getByText('This demonstration does not affect history.')).toBeVisible();
    await page.getByRole('button', { name: 'Progress', exact: true }).click();
    await expect(page.getByText('No sessions recorded yet.')).toBeVisible();
  } else {
    await expect(page.getByText('Saved on this device.')).toBeVisible();
  }
  console.log(JSON.stringify(result));
});
