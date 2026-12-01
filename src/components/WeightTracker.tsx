import { useState, type FormEvent } from 'react';
import { type MetricRecord } from '../engine';
import { WEIGHT_GOAL_LB, weightInPounds } from '../weight';

export function WeeklyWeighIn({ onSave, recordedThisWeek }: { onSave: (weight: number) => Promise<void>; recordedThisWeek: boolean }) {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const weight = Number(value);
    if (!value.trim() || !Number.isFinite(weight) || weight <= 0) {
      setMessage('Enter a positive weight in pounds.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try { await onSave(weight); setMessage('Weight saved on this device.'); setValue(''); }
    catch (error) { setMessage(`Could not save or refresh weight. Check Progress before retrying: ${String(error)}`); }
    finally { setBusy(false); }
  }

  return <form className="weekly-weigh-in" onSubmit={event => void submit(event)}>
    <h3>Weekly weigh-in</h3>
    <p>{recordedThisWeek ? 'A weight is recorded this week. You can also add today’s weight.' : 'Your weekly weigh-in is due.'} Recording is optional; you can start without it.</p>
    <label htmlFor="weekly-weight">Current weight (lb)</label>
    <input id="weekly-weight" type="number" inputMode="decimal" min="0" step="any" value={value} onChange={event => setValue(event.target.value)} />
    <div className="actions"><button type="submit" className="button-secondary" disabled={busy}>Save weight</button></div>
    {message && <p role="status">{message}</p>}
  </form>;
}

export function WeightTracker({ metrics }: { metrics: MetricRecord[] }) {
  const weights = metrics.flatMap(metric => {
    const pounds = weightInPounds(metric);
    return pounds === null ? [] : [{ ...metric, pounds }];
  }).sort((a, b) => b.recordedAt - a.recordedAt);
  const latest = weights[0];
  const difference = latest ? latest.pounds - WEIGHT_GOAL_LB : 0;
  const format = (weight: number) => Number(weight.toFixed(1)).toLocaleString();
  return <section className="section card" aria-labelledby="weight-tracker-title">
    <h2 id="weight-tracker-title">Weight tracker</h2>
    <p><strong>Goal:</strong> {WEIGHT_GOAL_LB} lb</p>
    {latest ? <>
      <p><strong>Latest:</strong> {format(latest.pounds)} lb · {new Date(latest.recordedAt).toLocaleDateString()}</p>
      <p>{Math.abs(difference) < 0.05 ? 'At the recorded goal.' : `${format(Math.abs(difference))} lb ${difference > 0 ? 'above' : 'below'} the goal.`}</p>
      <div className="table-wrap"><table><thead><tr><th>Date</th><th>Weight</th></tr></thead><tbody>
        {weights.map(weight => <tr key={weight.id}><td>{new Date(weight.recordedAt).toLocaleDateString()}</td><td>{format(weight.pounds)} lb</td></tr>)}
      </tbody></table></div>
    </> : <p>No weight recorded yet. Enter an optional weekly weight before a workout, or use Optional measurements below with a lb or kg unit.</p>}
    <p className="muted">Weights are self-reported, stored on this device and included in unencrypted backups.</p>
  </section>;
}
