import { useState } from 'react';
import { compareAssessments, compareObservations, measurementsForDate } from '../assessment';
import type { MetricRecord } from '../engine';

type SaveMeasurement = (kind: string, value: number, notes: string, sessionId?: string) => Promise<void>;

function MeasurementEntry({ kind, label, notesLabel, wholeNumber = false, sessionId, onSave }: {
  kind: string;
  label: string;
  notesLabel: string;
  wholeNumber?: boolean;
  sessionId?: string;
  onSave: SaveMeasurement;
}) {
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const id = kind.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const save = async () => {
    const number = Number(value);
    if (!value.trim() || !Number.isFinite(number) || number < 0 || (wholeNumber && !Number.isInteger(number))) {
      setMessage(wholeNumber ? 'Enter a whole number of zero or more.' : 'Enter a number of zero or more.');
      return;
    }
    setSaving(true);
    try {
      await onSave(kind, number, notes.trim(), sessionId);
      setMessage('Saved on this device.');
      setValue('');
    } catch (error) {
      setMessage(`Could not confirm the save; check your measurements before retrying: ${String(error)}`);
    } finally { setSaving(false); }
  };
  return <div className="assessment-entry">
    <label htmlFor={`${id}-value`}>{label}</label>
    <input id={`${id}-value`} type="number" min="0" step={wholeNumber ? '1' : 'any'} value={value} onChange={event => { setValue(event.target.value); setMessage(''); }} />
    <label htmlFor={`${id}-notes`}>{notesLabel}</label>
    <input id={`${id}-notes`} value={notes} onChange={event => setNotes(event.target.value)} />
    <button className="button-secondary" disabled={saving} onClick={() => void save()}>Save {kind}</button>
    {message && <p role="status">{message}</p>}
  </div>;
}

export function AssessmentCapture({ date, sessionId, onSave }: {
  date: string;
  sessionId: string;
  onSave: SaveMeasurement;
}) {
  const assessments = measurementsForDate(date);
  if (!assessments.length) return null;
  return <section className="card section" aria-labelledby="capture-title">
    <h2 id="capture-title">Optional assessment notes</h2>
    <p>Record the count from the workout interval you just finished, if you counted it. Do not repeat the exercise or push harder to get a number. Skip this entirely if you prefer.</p>
    {assessments.map(item => <div key={item.kind}>
      <h3>{item.kind}</h3>
      <p>{item.instructions}</p>
      <MeasurementEntry kind={item.kind} label={`Count: ${item.kind}`} wholeNumber sessionId={sessionId} onSave={onSave}
        notesLabel={item.requiresResistance ? 'Band and grip used (needed for a meaningful comparison)' : 'Chair, assistance or counting notes (optional)'} />
    </div>)}
  </section>;
}

export function AssessmentReport({ metrics, completedPrimary, completedMinutes, onSave }: {
  metrics: readonly MetricRecord[];
  completedPrimary: number;
  completedMinutes: number;
  onSave: SaveMeasurement;
}) {
  const comparisons = compareAssessments(metrics);
  const optionalComparisons = compareObservations(metrics);
  const observations = [
    { kind: 'Body weight', label: 'Body weight (optional)', notes: 'Weight unit, for example lb or kg' },
    { kind: 'Waist', label: 'Waist (optional)', notes: 'Length unit, for example in or cm' },
    { kind: 'Resting heart rate', label: 'Resting heart rate (optional)', notes: 'Unit or measurement notes' },
    { kind: 'Energy', label: 'Energy (optional)', notes: 'Scale and context, for example 1–5' },
  ];
  return <section className="section card" aria-labelledby="final-report-title">
    <div className="eyebrow">January 1 · reflection and celebration</div>
    <h2 id="final-report-title">Your final assessment</h2>
    <p>You completed {completedPrimary} of 30 primary sessions, with {Math.round(completedMinutes)} completed session minutes across the program. Every session you completed counts. This report is optional, not a medical assessment.</p>
    <h3>1. Review your timed observations</h3>
    <p className="muted">These are self-reported counts from the prescribed workout intervals, not a test of maximum effort. Matching notes do not prove that conditions or form were identical.</p>
    {comparisons.map(({ assessment, baseline, reassessment, comparable }) => <div className="assessment-comparison" key={assessment.kind}>
      <strong>{assessment.kind}</strong>
      <p>Baseline ({assessment.baselineDate}): {baseline ? `${baseline.value} · ${baseline.unit || 'no notes'}` : 'not recorded'}<br />
        Reassessment ({assessment.reassessmentDate}): {reassessment ? `${reassessment.value} · ${reassessment.unit || 'no notes'}` : 'not recorded'}</p>
      {baseline && reassessment && <p>{comparable ? `Difference in recorded counts: ${reassessment.value - baseline.value > 0 ? '+' : ''}${reassessment.value - baseline.value}.` : 'Not directly comparable: notes differ or required band details are missing.'}</p>}
    </div>)}
    <h3>Optional body and wellbeing observations</h3>
    <p className="muted">Baseline is the first entry from December 1–7; final is the latest entry from December 29–January 1. Units or scale notes must match; results are not diagnoses or estimates.</p>
    {optionalComparisons.map(({ kind, baseline, final, comparable, latest }) => <div className="assessment-comparison" key={kind}>
      <strong>{kind}</strong>
      <p>Baseline: {baseline ? `${baseline.value} · ${baseline.unit || 'no units or notes'}` : 'not recorded'}<br />
        Final: {final ? `${final.value} · ${final.unit || 'no units or notes'}` : 'not recorded'}</p>
      {baseline && final && <p>{comparable ? `Difference in recorded values: ${final.value - baseline.value > 0 ? '+' : ''}${Number((final.value - baseline.value).toFixed(2))}.` : 'Not directly comparable: units or scale notes are missing or differ.'}</p>}
      {latest && <p>Latest entry ({new Date(latest.recordedAt).toLocaleDateString()}): {latest.value} {latest.unit}</p>}
    </div>)}
    <h3>2. Optionally add today's observations</h3>
    <p>These are self-reported and saved with the actual entry date. Leave any blank; none are required. No extra exercise is needed for this report.</p>
    {observations.map(item => <MeasurementEntry key={item.kind} kind={item.kind} label={item.label} notesLabel={item.notes} onSave={onSave} />)}
    <h3>3. Keep your record</h3>
    <p>Take a moment to acknowledge the work you did. Your optional observations and session history stay on this device; export a backup in Progress if you want a copy.</p>
  </section>;
}
