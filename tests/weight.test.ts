import { describe, expect, it } from 'vitest';
import { bandGuidance } from '../src/bands';
import { weekStart, weightInPounds, weightRecordedThisWeek } from '../src/weight';
import type { MetricRecord } from '../src/engine';

const weight = (recordedAt: Date, value = 300, unit = 'lb'): MetricRecord => ({
  id: 'weight', kind: 'Body weight', value, unit, recordedAt: recordedAt.getTime(),
});

describe('weekly weight tracking', () => {
  it('uses local Monday-to-Sunday weeks and excludes future or unitless entries', () => {
    const tuesday = new Date(2026, 11, 1, 10);
    expect(weekStart(tuesday)).toBe('2026-11-30');
    expect(weightRecordedThisWeek([weight(new Date(2026, 10, 30, 9))], tuesday)).toBe(true);
    expect(weightRecordedThisWeek([weight(new Date(2026, 10, 29, 9))], tuesday)).toBe(false);
    expect(weightRecordedThisWeek([weight(new Date(2026, 11, 2, 9))], tuesday)).toBe(false);
    expect(weightRecordedThisWeek([weight(tuesday, 300, '')], tuesday)).toBe(false);
    expect(weightRecordedThisWeek([weight(new Date(2026, 11, 6, 9))], new Date(2026, 11, 7, 9))).toBe(false);
  });

  it('only converts positive, explicitly identified body weights', () => {
    const now = new Date();
    expect(weightInPounds(weight(now, 300, 'lbs'))).toBe(300);
    expect(weightInPounds(weight(now, 100, 'kg'))).toBeCloseTo(220.462, 2);
    expect(weightInPounds(weight(now, 0))).toBeNull();
    expect(weightInPounds(weight(now, 300, ''))).toBeNull();
    expect(weightInPounds({ ...weight(now), kind: 'Waist' })).toBeNull();
  });
});

describe('resistance band guidance', () => {
  it('never guesses from colors and distinguishes verified long and loop bands', () => {
    expect(bandGuidance('band-curls', null)).toContain('No long band color verified');
    expect(bandGuidance('hip-abductions', { manufacturer: 'Example', longBand: 'red', loopBand: null })).toContain('No loop band color verified');
    expect(bandGuidance('band-curls', { manufacturer: 'Example', longBand: 'red', loopBand: 'green' })).toContain('long band: red');
    expect(bandGuidance('hip-abductions', { manufacturer: 'Example', longBand: 'red', loopBand: 'green' })).toContain('loop band: green');
    expect(bandGuidance('sit-to-stands', null)).toBeNull();
  });
});
