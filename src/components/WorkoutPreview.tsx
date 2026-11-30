import { exercises, type Session, type TimelineKind } from '../program';

const phaseNames: Record<TimelineKind, string> = {
  warmup: 'Warm-up',
  work: 'Primary circuit',
  rest: 'Recovery',
  'tai-chi': 'Chair Tai Chi',
  finisher: 'Conditioning finisher',
  mobility: 'Gentle mobility',
  cooldown: 'Cooldown',
};

export function equipmentForSession(session: Session): string[] {
  const items = [...new Set(session.exerciseIds.flatMap(id => exercises[id].equipment))];
  if (session.code === 'E') items.push('yoga mat (optional for mobility)');
  return items.filter(item => !item.endsWith(' (optional)') || !items.includes(item.replace(' (optional)', '')));
}

export function WorkoutPreview({ session }: { session: Session }) {
  const phases = session.code === 'E'
    ? ['warmup', 'tai-chi', 'mobility', 'cooldown'] as const
    : ['warmup', 'work', 'finisher', 'cooldown'] as const;
  const work = session.timeline.find(interval => interval.kind === 'work');
  const rest = session.timeline.find(interval => interval.kind === 'rest');

  return <section className="card section workout-preview" id="workout-preview" aria-labelledby="preview-title">
    <p className="eyebrow">{session.date} · 30 minutes</p>
    <h2 id="preview-title">{session.title}</h2>
    <p><strong>Equipment:</strong> {equipmentForSession(session).join(', ')}.</p>
    <p className="muted">Preview only. This does not start or change your prescribed workout.</p>
    {phases.map(kind => {
      const intervals = session.timeline.filter(interval => interval.kind === kind);
      const seconds = intervals.reduce((sum, interval) => sum + interval.durationSeconds, 0)
        + (kind === 'work' ? session.timeline.filter(interval => interval.kind === 'rest').reduce((sum, interval) => sum + interval.durationSeconds, 0) : 0);
      const names = [...new Set(intervals.map(interval => interval.exerciseId ? exercises[interval.exerciseId].name : interval.label)
        .filter((name): name is string => Boolean(name)))];
      return <div key={kind} className="preview-phase">
        <h3>{phaseNames[kind]} · {seconds / 60} minutes</h3>
        {kind === 'work' && work && rest && <p>Three rounds · {work.durationSeconds} seconds movement / {rest.durationSeconds} seconds recovery per exercise.</p>}
        {kind === 'tai-chi' && <p>Three gentle rounds.</p>}
        <ol>{names.map(name => <li key={name}>{name}</li>)}</ol>
      </div>;
    })}
  </section>;
}
