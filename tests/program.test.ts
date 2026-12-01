import { describe, expect, it } from 'vitest';
import { exercises, getSessionForDate, programSchedule, sessionExercises } from '../src/program';

describe('training program schedule', () => {
  it('uses the prescribed local dates and sequence including recovery and assessments', () => {
    expect(programSchedule).toHaveLength(32);
    expect(programSchedule.slice(0, 30).map((day) => day.code).join(' ')).toBe(
      'A B D C A D E B A D C B D E A B D C A D E B A D E C D E A B',
    );
    expect(programSchedule.map((day) => day.date)).toEqual([
      ...Array.from({ length: 31 }, (_, index) => `2026-12-${String(index + 1).padStart(2, '0')}`),
      '2027-01-01',
    ]);
    expect(getSessionForDate('2026-12-29')).toMatchObject({ code: 'A', assessment: 'upper' });
    expect(getSessionForDate('2026-12-30')).toMatchObject({ code: 'B', assessment: 'lower-cardio' });
    expect(getSessionForDate('2026-12-31')).toMatchObject({ code: 'E' });
    expect(getSessionForDate('2027-01-01')).toMatchObject({ code: 'E', assessment: 'final' });
    for (const date of ['2026-11-30', '2027-01-02', '2026-12-1', '2026-12-32', '2026-12-01T00:00:00Z', '']) {
      expect(getSessionForDate(date)).toBeUndefined();
    }
  });

  it('provides contiguous exactly 30-minute timelines for every scheduled date', () => {
    for (const day of programSchedule) {
      const session = getSessionForDate(day.date)!;
      let end = 0;
      for (const interval of session.timeline) {
        expect(interval.startSeconds).toBe(end);
        expect(interval.durationSeconds).toBeGreaterThan(0);
        end += interval.durationSeconds;
      }
      expect(end).toBe(1800);
      expect(session.durationSeconds).toBe(1800);
      expect(session.timeline[0]).toMatchObject({ kind: 'warmup', durationSeconds: 60 });
      expect(session.timeline.at(-1)).toMatchObject({ kind: 'cooldown', durationSeconds: 60 });
    }
  });

  it('uses the prescribed minute-by-minute warmup, finisher and cooldown on every applicable date', () => {
    const gentleWarmup = ['Relaxed breathing', 'Shoulder rolls and arm circles', 'Seated marching', 'Gentle torso rotations', 'Ankle movements and heel raises'];
    const activeWarmup = ['Easy seated march', 'Seated step jacks', 'Seated boxing', 'Supported side steps', 'Seated power marching'];
    const finisher = ['Seated marching', 'Supported standing knee raises', 'Supported standing boxing', 'Supported step jacks', 'Gentle seated marching'];
    const cooldown = ['Seated hamstring stretch', 'Seated chest stretch', 'Shoulder stretch', 'Seated calf stretch', 'Relaxed breathing'];
    const mobility = ['Ankle circles', 'Knee rocks', 'Alternating heel slides', 'Pelvic tilts', 'Glute squeezes'];
    for (const day of programSchedule) {
      const session = getSessionForDate(day.date)!;
      const checkMinutes = (kind: 'warmup' | 'finisher' | 'mobility' | 'cooldown', labels: string[], start: number) => {
        const intervals = session.timeline.filter((interval) => interval.kind === kind);
        expect(intervals.map((interval) => interval.label)).toEqual(labels);
        expect(intervals.map((interval) => interval.durationSeconds)).toEqual([60, 60, 60, 60, 60]);
        expect(intervals.map((interval) => interval.startSeconds)).toEqual(labels.map((_, index) => start + index * 60));
      };
      checkMinutes('warmup', day.code === 'E' ? gentleWarmup : activeWarmup, 0);
      checkMinutes('cooldown', cooldown, 1500);
      if (day.code === 'E') {
        checkMinutes('mobility', mobility, 1200);
        expect(session.timeline.some((interval) => interval.kind === 'finisher')).toBe(false);
      } else {
        checkMinutes('finisher', finisher, 1200);
        expect(session.timeline.some((interval) => interval.kind === 'mobility')).toBe(false);
      }
    }
  });

  it.each([
    ['2026-12-01', 30, 30], ['2026-12-08', 35, 25],
    ['2026-12-15', 40, 20], ['2026-12-22', 45, 15],
    ['2026-12-29', 30, 30], ['2026-12-30', 30, 30],
  ])('prescribes three rounds on %s with %i seconds work and %i rest', (date, work, rest) => {
    const session = getSessionForDate(date)!;
    const workIntervals = session.timeline.filter((interval) => interval.kind === 'work');
    const restIntervals = session.timeline.filter((interval) => interval.kind === 'rest');
    expect(workIntervals).toHaveLength(15);
    expect(restIntervals).toHaveLength(15);
    expect(workIntervals.map((interval) => interval.exerciseId)).toEqual(
      [...session.exerciseIds, ...session.exerciseIds, ...session.exerciseIds],
    );
    expect(workIntervals.map((interval) => interval.round)).toEqual(
      Array.from({ length: 15 }, (_, index) => Math.floor(index / 5) + 1),
    );
    expect(workIntervals.every((interval) => interval.durationSeconds === work)).toBe(true);
    expect(restIntervals.every((interval) => interval.durationSeconds === rest)).toBe(true);
    expect(session.timeline.filter((interval) => interval.kind === 'finisher')).toHaveLength(5);
  });

  it('uses continuous gentle Tai Chi rounds, mobility, and stretching for all recovery sessions', () => {
    for (const day of programSchedule.filter((entry) => entry.code === 'E')) {
      const session = getSessionForDate(day.date)!;
      const taiChi = session.timeline.filter((interval) => interval.kind === 'tai-chi');
      expect(taiChi).toHaveLength(15);
      expect(taiChi.every((interval) => interval.durationSeconds === 60)).toBe(true);
      expect(taiChi.map((interval) => interval.exerciseId)).toEqual([
        ...sessionExercises.E, ...sessionExercises.E, ...sessionExercises.E,
      ]);
      const mobility = session.timeline.filter((interval) => interval.kind === 'mobility');
      expect(mobility[0].guidance).toMatch(/otherwise remain seated/i);
      expect(mobility[4].guidance).toMatch(/continue the transition into the next interval/i);
    }
  });

  it('provides a detailed prescription for every exercise and safe floor transitions', () => {
    for (const ids of Object.values(sessionExercises)) {
      expect(ids).toHaveLength(5);
      for (const id of ids) {
        const exercise = exercises[id];
        expect(exercise.id).toBe(id);
        expect(exercise.equipment.length).toBeGreaterThan(0);
        expect(exercise.instructions.length).toBeGreaterThan(1);
        for (const text of [exercise.positioning, exercise.breathing, exercise.safety, exercise.coaching, exercise.resistance]) {
          expect(text.length).toBeGreaterThan(10);
        }
        expect(exercise.mistakes.length).toBeGreaterThan(0);
      }
    }
    const core = getSessionForDate('2026-12-26')!;
    const beforeFloor = core.timeline.find((interval) => interval.kind === 'rest' && interval.exerciseId === 'side-bends')!;
    expect(beforeFloor.guidance).toContain('Mat glute bridges');
    expect(beforeFloor.guidance).toMatch(/continue the transition during work time/);
    expect(exercises['glute-bridges'].safety).toMatch(/seated/);
    expect(exercises['bird-dogs'].safety).toMatch(/seated/);
  });

  it('keeps light band or empty hand guidance for lateral raises', () => {
    const raises = exercises['lateral-raises'];
    expect(raises.equipment.join(' ')).toMatch(/light resistance band/i);
    expect(raises.positioning).toMatch(/under both feet/i);
    expect(raises.resistance).toMatch(/empty hands/i);
    expect([raises.equipment.join(' '), raises.positioning, raises.resistance].join(' ')).not.toMatch(/hand weights/i);
  });

  it('uses supported standing movements without changing the seated assessment intervals', () => {
    expect(sessionExercises.B).toContain('supported-squats');
    expect(sessionExercises.B).toContain('knee-lifts');
    expect(sessionExercises.D).toEqual(['power-marching', 'standing-side-steps', 'seated-march-boxing', 'standing-jacks', 'standing-knee-raises']);
    for (const id of ['standing-side-steps', 'standing-jacks', 'standing-knee-raises', 'supported-squats'] as const) {
      expect(exercises[id].safety).toMatch(/support|standing/i);
      expect(exercises[id].safety).toMatch(/seat|sit/i);
    }
    for (const date of ['2026-12-02', '2026-12-30']) {
      expect(getSessionForDate(date)!.timeline.find(interval => interval.kind === 'work')).toMatchObject({
        exerciseId: 'sit-to-stands', round: 1, durationSeconds: 30,
      });
    }
    for (const date of ['2026-12-03', '2026-12-30']) {
      expect(getSessionForDate(date)!.timeline.find(interval => interval.kind === 'finisher')).toMatchObject({
        label: 'Seated marching', durationSeconds: 60,
      });
    }
  });

  it('retains the original movements for older snapshots and assigns optional reps only to new work intervals', () => {
    const current = getSessionForDate('2026-12-01')!;
    const legacy = getSessionForDate('2026-12-01', 'legacy')!;
    expect(current.exerciseIds).toContain('seated-march-boxing');
    expect(legacy.exerciseIds).toContain('lateral-raises');
    expect(legacy.timeline[0].label).toBe('Relaxed breathing');
    expect(current.timeline.filter(interval => interval.kind === 'work').every(interval => interval.suggestedReps === 10)).toBe(true);
    expect(legacy.timeline.every(interval => interval.suggestedReps === undefined)).toBe(true);
    expect(current.timeline.map(interval => interval.durationSeconds)).toEqual(legacy.timeline.map(interval => interval.durationSeconds));
  });
});
