import type { MetricRecord } from './engine';

export interface TimedAssessment {
  kind: string;
  baselineDate: string;
  reassessmentDate: string;
  instructions: string;
  requiresResistance: boolean;
}

export const timedAssessments: readonly TimedAssessment[] = [
  {
    kind: '30-second band curls',
    baselineDate: '2026-12-01',
    reassessmentDate: '2026-12-29',
    instructions: 'Count comfortable, controlled curls during the first 30-second band-curl work interval. Record the band and grip used so you can repeat them.',
    requiresResistance: true,
  },
  {
    kind: '30-second chair sit-to-stands',
    baselineDate: '2026-12-02',
    reassessmentDate: '2026-12-30',
    instructions: 'Count controlled sit-to-stands during the first 30-second work interval. Use the same chair, assistance and form each time.',
    requiresResistance: false,
  },
  {
    kind: '60-second seated marching',
    baselineDate: '2026-12-03',
    reassessmentDate: '2026-12-30',
    instructions: 'Count alternating knee lifts during the first one-minute seated-marching finisher. Use the same counting method and form each time.',
    requiresResistance: false,
  },
];

export function localCalendarDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function metricDate(metric: MetricRecord): string {
  return metric.sessionId?.split('|')[0] ?? localCalendarDate(new Date(metric.recordedAt));
}

export function measurementsForDate(date: string): readonly TimedAssessment[] {
  return timedAssessments.filter(a => a.baselineDate === date || a.reassessmentDate === date);
}

export function compareAssessments(metrics: readonly MetricRecord[]) {
  return timedAssessments.map(assessment => {
    const find = (date: string) => metrics
      .filter(metric => metric.kind === assessment.kind && metricDate(metric) === date)
      .sort((a, b) => b.recordedAt - a.recordedAt || b.id.localeCompare(a.id))[0];
    const baseline = find(assessment.baselineDate);
    const reassessment = find(assessment.reassessmentDate);
    const baselineNotes = baseline?.unit?.trim().toLowerCase() ?? '';
    const reassessmentNotes = reassessment?.unit?.trim().toLowerCase() ?? '';
    const comparable = Boolean(baseline && reassessment
      && baselineNotes === reassessmentNotes
      && (!assessment.requiresResistance || baselineNotes));
    return { assessment, baseline, reassessment, comparable };
  });
}

export function compareObservations(metrics: readonly MetricRecord[]) {
  return ['Body weight', 'Waist', 'Resting heart rate', 'Energy'].map(kind => {
    const records = metrics.filter(metric => metric.kind === kind).slice().sort((a, b) => a.recordedAt - b.recordedAt || a.id.localeCompare(b.id));
    const baseline = records.find(metric => metricDate(metric) >= '2026-12-01' && metricDate(metric) <= '2026-12-07');
    const final = records.filter(metric => metricDate(metric) >= '2026-12-29' && metricDate(metric) <= '2027-01-01').at(-1);
    const comparable = Boolean(baseline && final && baseline.unit?.trim()
      && baseline.unit.trim().toLowerCase() === final.unit?.trim().toLowerCase());
    return { kind, baseline, final, comparable, latest: records.at(-1) };
  });
}
