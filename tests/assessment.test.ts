import { describe, expect, it } from 'vitest';
import { compareAssessments, compareObservations, measurementsForDate } from '../src/assessment';
import type { MetricRecord } from '../src/engine';

const record = (id: string, date: string, value: number, unit?: string, recordedAt = 1): MetricRecord => ({
  id, recordedAt, kind: '30-second band curls', value, sessionId: `${date}|session`,
  ...(unit ? { unit } : {}),
});

describe('optional assessment comparisons', () => {
  it('associates the scheduled days without adding workout intervals', () => {
    expect(measurementsForDate('2026-12-30').map(x => x.kind)).toEqual([
      '30-second chair sit-to-stands', '60-second seated marching',
    ]);
    expect(measurementsForDate('2027-01-01')).toEqual([]);
  });

  it('uses the latest recorded value for the scheduled date, not ID order', () => {
    const values = [record('z', '2026-12-01', 5, 'light band', 1), record('a', '2026-12-01', 9, 'light band', 2),
      record('b', '2026-12-29', 10, 'Light Band', 3)];
    const comparison = compareAssessments(values)[0];
    expect(comparison.baseline?.value).toBe(9);
    expect(comparison.reassessment?.value).toBe(10);
    expect(comparison.comparable).toBe(true);
  });

  it('never treats missing or changed band notes as comparable', () => {
    expect(compareAssessments([record('a', '2026-12-01', 9), record('b', '2026-12-29', 10)])[0].comparable).toBe(false);
    expect(compareAssessments([record('a', '2026-12-01', 9, 'light'), record('b', '2026-12-29', 10, 'heavy')])[0].comparable).toBe(false);
    expect(compareAssessments([])[0].baseline).toBeUndefined();
  });

  it('only compares dated observations with matching explicit units', () => {
    const observation = (id: string, date: string, value: number, unit?: string): MetricRecord => ({
      id, kind: 'Body weight', value, recordedAt: 1, sessionId: `${date}|session`, ...(unit ? { unit } : {}),
    });
    const values = [observation('a', '2026-12-01', 100, 'kg'), observation('b', '2027-01-01', 98, 'kg'),
      observation('c', '2027-01-02', 97, 'kg')];
    expect(compareObservations(values)[0]).toMatchObject({ baseline: { value: 100 }, final: { value: 98 }, comparable: true });
    expect(compareObservations([values[0], observation('d', '2027-01-01', 220, 'lb')])[0].comparable).toBe(false);
    expect(compareObservations([observation('a', '2026-12-01', 100), observation('b', '2027-01-01', 98)])[0].comparable).toBe(false);
  });
});
