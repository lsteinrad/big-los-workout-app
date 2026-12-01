import { exercises, type ExerciseId } from './exercises';

export { exercises } from './exercises';
export type { Exercise, ExerciseCategory, ExerciseId } from './exercises';

export type SessionCode = 'A' | 'B' | 'C' | 'D' | 'E';
export type Assessment = 'upper' | 'lower-cardio' | 'final';
export type TimelineKind = 'warmup' | 'work' | 'rest' | 'tai-chi' | 'finisher' | 'mobility' | 'cooldown';

export interface ScheduledSession {
  date: string;
  code: SessionCode;
  title: string;
  assessment?: Assessment;
}

export interface TimelineInterval {
  kind: TimelineKind;
  startSeconds: number;
  durationSeconds: number;
  guidance: string;
  label?: string;
  exerciseId?: ExerciseId;
  round?: number;
  suggestedReps?: number;
}

export interface Session extends ScheduledSession {
  durationSeconds: 1800;
  exerciseIds: readonly ExerciseId[];
  timeline: TimelineInterval[];
}

const legacyExercises: Record<SessionCode, readonly ExerciseId[]> = {
  A: ['band-curls', 'band-chest-press', 'band-rows', 'lateral-raises', 'band-pull-aparts'],
  B: ['sit-to-stands', 'hip-abductions', 'supported-squats', 'standing-knee-raises', 'calf-raises'],
  C: ['cross-body-crunches', 'torso-rotations', 'side-bends', 'glute-bridges', 'bird-dogs'],
  D: ['standing-march', 'standing-side-steps', 'standing-boxing', 'standing-jacks', 'standing-hamstring-curls'],
  E: ['cloud-hands', 'holding-ball', 'pushing-waves', 'parting-mane', 'raising-energy'],
};

export const sessionExercises: Record<SessionCode, readonly ExerciseId[]> = {
  ...legacyExercises,
  A: ['band-curls', 'band-chest-press', 'band-rows', 'band-pull-aparts', 'seated-march-boxing'],
  B: ['sit-to-stands', 'hip-abductions', 'supported-squats', 'knee-lifts', 'calf-raises'],
  D: ['power-marching', 'standing-side-steps', 'seated-march-boxing', 'standing-jacks', 'standing-knee-raises'],
};

const titles: Record<SessionCode, string> = {
  A: 'Seated upper body',
  B: 'Lower body',
  C: 'Core and mat',
  D: 'Chair and supported cardio',
  E: 'Chair Tai Chi recovery',
};

const decemberCodes: readonly SessionCode[] = [
  'A', 'B', 'D', 'C', 'A', 'D', 'E', 'B', 'A', 'D', 'C', 'B', 'D', 'E',
  'A', 'B', 'D', 'C', 'A', 'D', 'E', 'B', 'A', 'D', 'E', 'C', 'D', 'E',
  'A', 'B', 'E',
];

/** Dates are local calendar labels, not UTC timestamps. */
export const programSchedule: readonly ScheduledSession[] = [
  ...decemberCodes.map((code, index): ScheduledSession => {
    const day = index + 1;
    const assessment: Assessment | undefined = day === 29 ? 'upper' : day === 30 ? 'lower-cardio' : undefined;
    return {
      date: `2026-12-${String(day).padStart(2, '0')}`,
      code,
      title: assessment ? `${titles[code]} reassessment` : titles[code],
      ...(assessment ? { assessment } : {}),
    };
  }),
  { date: '2027-01-01', code: 'E', title: 'Final assessment and celebration', assessment: 'final' },
];

interface Minute {
  label: string;
  guidance: string;
  exerciseId?: ExerciseId;
}

const gentleWarmup: readonly Minute[] = [
  { label: 'Relaxed breathing', guidance: 'Sit on a stable, nonslip chair with feet supported; breathe gently. Stop for pain, dizziness, or chest discomfort.' },
  { label: 'Shoulder rolls and arm circles', guidance: 'Roll shoulders slowly, then make small comfortable arm circles. Keep your neck relaxed.' },
  { label: 'Seated marching', guidance: 'Alternate lifting and lowering your feet gently, keeping your torso upright.' },
  { label: 'Gentle torso rotations', guidance: 'With hips steady and feet planted, turn your torso gently from side to side without forcing the movement.' },
  { label: 'Ankle movements and heel raises', guidance: 'Move ankles comfortably, alternating sides, then gently raise and lower both heels while seated.' },
];
const activeWarmup: readonly Minute[] = [
  { label: 'Easy seated march', exerciseId: 'power-marching', guidance: 'Start slowly and gradually add comfortable arm swings. Breathe naturally and stay able to speak in complete sentences.' },
  { label: 'Seated step jacks', exerciseId: 'seated-jacks', guidance: 'Step out and open your arms at an easy pace. Gradually increase your movement without jumping.' },
  { label: 'Seated boxing', exerciseId: 'boxing', guidance: 'Alternate controlled punches, below shoulder height. Breathe out gently with each punch.' },
  { label: 'Supported side steps', exerciseId: 'standing-side-steps', guidance: 'Stand slowly using stable support and step side to side. If standing is unsafe, step feet out and in while seated.' },
  { label: 'Seated power marching', exerciseId: 'power-marching', guidance: 'Sit slowly and march with arm swings at a comfortable, conversational pace. Slow down whenever needed.' },
];
const finisher: readonly Minute[] = [
  { label: 'Seated marching', guidance: 'Sit tall and alternate lifting your feet at a comfortable pace.' },
  { label: 'Supported standing knee raises', exerciseId: 'standing-knee-raises', guidance: 'Stand slowly with stable support, then alternate comfortable knee lifts. Continue your transition during this minute if needed; sit for knee lifts if standing is unsafe.' },
  { label: 'Supported standing boxing', exerciseId: 'standing-boxing', guidance: 'Keep one hand on stable support and punch gently with the other; switch sides carefully. Sit to box if standing is unsafe.' },
  { label: 'Supported step jacks', exerciseId: 'standing-jacks', guidance: 'Hold stable support and step out while opening the free arm; switch sides carefully. Step rather than jump, or do this seated.' },
  { label: 'Gentle seated marching', guidance: 'Sit down slowly using stable support, then alternate lifting your feet and breathe comfortably. Continue the transition during this minute if needed.' },
];
const mobility: readonly Minute[] = [
  { label: 'Ankle circles', guidance: 'Transition slowly within this time to lie on a mat only if you can get down and back up safely; otherwise remain seated. Circle each ankle gently, alternating sides.' },
  { label: 'Knee rocks', guidance: 'On your back with knees bent, gently rock knees side to side; seated, make small comfortable knee movements instead.' },
  { label: 'Alternating heel slides', guidance: 'Slide one heel away and back, then alternate sides. Move gently on the mat or while seated.' },
  { label: 'Pelvic tilts', guidance: 'Gently tilt your pelvis and return to neutral, lying on the mat or sitting upright. Avoid forcing your back.' },
  { label: 'Glute squeezes', guidance: 'Gently tighten and release your glutes on the mat or seated. Allow time to return safely to the chair; continue the transition into the next interval if needed, without rushing.' },
];
const cooldown: readonly Minute[] = [
  { label: 'Seated hamstring stretch', guidance: 'Sit tall, extend one leg with heel down and gently hinge forward from the hips; alternate sides. Do not bounce.' },
  { label: 'Seated chest stretch', guidance: 'Sit tall and gently open your chest with arms comfortably to the sides; avoid painful ranges.' },
  { label: 'Shoulder stretch', guidance: 'Gently bring one arm across the chest and support it with the other arm; alternate sides without pulling forcefully.' },
  { label: 'Seated calf stretch', guidance: 'Extend one leg with heel down and gently draw the toes toward you; alternate sides without bouncing.' },
  { label: 'Relaxed breathing', guidance: 'Sit comfortably and breathe slowly and naturally, without holding your breath.' },
];

function transition(next: ExerciseId | undefined): string {
  const nextName = next ? exercises[next].name : 'the finisher';
  return `Recover and prepare for ${nextName}. Change equipment or position slowly; never rush. If the rest ends before you are safely positioned, continue the transition during work time and skip repetitions. Use the exercise's seated alternative if getting to or from the floor or standing is unsafe.`;
}

/** Return the session for an exact local YYYY-MM-DD label, or undefined outside the program. */
export function getSessionForDate(date: string, version: 'current' | 'legacy' = 'current'): Session | undefined {
  const scheduled = programSchedule.find((item) => item.date === date);
  if (!scheduled) return undefined;

  const ids = (version === 'legacy' ? legacyExercises : sessionExercises)[scheduled.code];
  const timeline: TimelineInterval[] = [];
  let elapsed = 0;
  const add = (kind: TimelineKind, durationSeconds: number, guidance: string, exerciseId?: ExerciseId, round?: number, label?: string) => {
    timeline.push({ kind, startSeconds: elapsed, durationSeconds, guidance, ...(exerciseId ? { exerciseId } : {}), ...(round ? { round } : {}), ...(label ? { label } : {}), ...(kind === 'work' && version === 'current' ? { suggestedReps: 10 } : {}) });
    elapsed += durationSeconds;
  };
  const addMinutes = (kind: TimelineKind, minutes: readonly Minute[]) => {
    for (const minute of minutes) add(kind, 60, minute.guidance, minute.exerciseId, undefined, minute.label);
  };

  addMinutes('warmup', version === 'legacy' || scheduled.code === 'E' ? gentleWarmup : activeWarmup);
  if (scheduled.code === 'E') {
    for (let round = 1; round <= 3; round++) {
      for (const id of ids) {
        add('tai-chi', 60, `Move gently with ${exercises[id].name}. Transition slowly within this minute; rest whenever needed.`, id, round);
      }
    }
    addMinutes('mobility', mobility);
  } else {
    const day = Number(date.slice(-2));
    const workSeconds = scheduled.assessment ? 30 : day <= 7 ? 30 : day <= 14 ? 35 : day <= 21 ? 40 : 45;
    for (let round = 1; round <= 3; round++) {
      ids.forEach((id, index) => {
        add('work', workSeconds, `Perform ${exercises[id].name} at a comfortable pace. Complete any safe transition first; use the stated alternative if needed.`, id, round);
        const next = index < ids.length - 1 ? ids[index + 1] : round < 3 ? ids[0] : undefined;
        add('rest', 60 - workSeconds, transition(next), id, round);
      });
    }
    addMinutes('finisher', finisher);
  }
  addMinutes('cooldown', cooldown);

  return { ...scheduled, durationSeconds: 1800, exerciseIds: ids, timeline };
}
