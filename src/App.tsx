import { useCallback, useEffect, useRef, useState } from 'react';
import ExerciseIllustration from './components/ExerciseIllustration';
import { AssessmentCapture, AssessmentReport } from './components/Assessment';
import { PlatformSafetyConfiguration as PlatformConfigurationForm } from './components/PlatformSafetyConfiguration';
import { equipmentForSession, WorkoutPreview } from './components/WorkoutPreview';
import { BandConfiguration as BandConfigurationForm } from './components/BandConfiguration';
import { WeeklyWeighIn, WeightTracker } from './components/WeightTracker';
import { compareAssessments, measurementsForDate } from './assessment';
import { bandGuidance, bandLabel } from './bands';
import { Coach } from './coaching';
import { weekdayReminderCalendar } from './reminders';
import { weightRecordedThisWeek } from './weight';
import {
  createWorkout, getProgress, interrupt, openWorkoutStorage, pause, resume, stop, tick, validateBackup,
  type BandConfiguration, type MetricRecord, type PlatformSafetyConfiguration, type SessionRecord, type WorkoutSnapshot, type WorkoutStorage,
} from './engine';
import { exercises, getSessionForDate, programSchedule } from './program';

type Screen = 'today' | 'workout' | 'history';
const START = '2026-12-01';
const END = '2027-01-01';
const safety = 'Talk in complete sentences and breathe naturally. Never hold your breath or rush. Stop for chest pain, dizziness, faintness, or unusual shortness of breath and seek appropriate medical evaluation. If you suspect a heart attack, call local emergency services immediately (911 in the US). Consult a clinician before starting; this app cannot establish medical clearance.';
const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const recordDate = (id: string) => id.split('|')[0];
const sessionForId = (id: string) => getSessionForDate(recordDate(id), id.endsWith('|v2') ? 'current' : 'legacy');
const formatTime = (ms: number) => {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
const uid = () => globalThis.crypto.randomUUID();

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function App() {
  const [screen, setScreen] = useState<Screen>('today');
  const [today, setToday] = useState(localDate());
  const [db, setDb] = useState<WorkoutStorage | null>(null);
  const [records, setRecords] = useState<SessionRecord[]>([]);
  const [metrics, setMetrics] = useState<MetricRecord[]>([]);
  const [platformConfiguration, setPlatformConfiguration] = useState<PlatformSafetyConfiguration | null>(null);
  const [platformFormVersion, setPlatformFormVersion] = useState(0);
  const [bands, setBands] = useState<BandConfiguration | null>(null);
  const [bandFormVersion, setBandFormVersion] = useState(0);
  const [snapshot, setSnapshot] = useState<WorkoutSnapshot | null>(null);
  const stateRef = useRef<WorkoutSnapshot | null>(null);
  const [demo, setDemo] = useState(false);
  const demoRef = useRef(false);
  const [review, setReview] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saved, setSaved] = useState(false);
  const [metricKind, setMetricKind] = useState('Body weight');
  const [metricValue, setMetricValue] = useState('');
  const [metricUnit, setMetricUnit] = useState('');
  const [starting, setStarting] = useState(false);
  const [todayPreview, setTodayPreview] = useState(false);
  const [calendarPreviewDate, setCalendarPreviewDate] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const reviewRef = useRef<HTMLDialogElement>(null);
  const detailsRef = useRef<HTMLDialogElement>(null);
  const coach = useRef(new Coach(() => setAudioUnavailable(true)));
  const queue = useRef<Promise<void>>(Promise.resolve());
  const lastSave = useRef(0);
  const lastCue = useRef('');

  useEffect(() => {
    if (review) reviewRef.current?.showModal();
  }, [review]);
  useEffect(() => {
    if (detailsOpen) detailsRef.current?.showModal();
  }, [detailsOpen]);

  const refresh = useCallback(async (storage: WorkoutStorage) => {
    const [sessions, measurements] = await Promise.all([storage.listSessions(), storage.listMetrics()]);
    setRecords(sessions);
    setMetrics(measurements);
  }, []);

  useEffect(() => {
    let active = true;
    let storage: WorkoutStorage | null = null;
    void (async () => {
      try {
        storage = await openWorkoutStorage();
        let [sessions, measurements, previous, platform, savedBands] = await Promise.all([
          storage.listSessions(), storage.listMetrics(), storage.loadSnapshot(), storage.loadPlatformSafetyConfiguration(), storage.loadBandConfiguration(),
        ]);
        if (previous && !['complete', 'stopped'].includes(previous.status) && recordDate(previous.sessionId) < localDate()) {
          previous = stop(previous, Date.now());
          await storage.saveProgress(previous);
          sessions = await storage.listSessions();
          if (active) setNotice('The prior scheduled day has passed, so that interrupted workout was recorded incomplete rather than carried forward.');
        }
        if (!active) { storage.close(); return; }
        setDb(storage);
        setRecords(sessions);
        setMetrics(measurements);
        setPlatformConfiguration(platform);
        setBands(savedBands);
        if (previous && !['complete', 'stopped'].includes(previous.status)) {
          stateRef.current = previous;
          setSnapshot(previous);
          setScreen('workout');
        }
        if (navigator.storage?.persist) void navigator.storage.persist();
      } catch (e) {
        if (active) setError(`Local storage is unavailable: ${String(e)}. Workouts cannot be safely saved.`);
      }
    })();
    return () => { active = false; storage?.close(); };
  }, []);

  const persist = useCallback((next: WorkoutSnapshot) => {
    if (!db || demoRef.current) return;
    setSaved(false);
    queue.current = queue.current.catch(() => undefined).then(async () => {
      await db.saveProgress(next);
      if (next.status === 'complete' || next.status === 'stopped') {
        await refresh(db);
        setSaved(true);
      }
    }).catch((e: unknown) => {
      setError(`Could not save workout: ${String(e)}. Do not rely on this record until storage is restored.`);
    });
  }, [db, refresh]);

  const update = useCallback((next: WorkoutSnapshot, force = false) => {
    stateRef.current = next;
    setSnapshot(next);
    const now = Date.now();
    if (force || now - lastSave.current >= 1000 || ['complete', 'stopped', 'interrupted', 'paused'].includes(next.status)) {
      lastSave.current = now;
      persist(next);
    }
  }, [persist]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setToday(localDate());
      const current = stateRef.current;
      if (current && (current.status === 'preparation' || current.status === 'running')) {
        if (!demoRef.current && recordDate(current.sessionId) < localDate()) {
          coach.current.cancel();
          setNotice('The scheduled day has passed. This workout was stopped and recorded incomplete rather than carried forward.');
          update(stop(interrupt(current), Date.now()), true);
        } else {
          update(tick(current, Date.now()));
        }
      }
    }, 250);
    const onVisibility = () => {
      if (document.hidden && stateRef.current) {
        const next = interrupt(stateRef.current);
        if (next.status === 'interrupted') { coach.current.cancel(); update(next, true); }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [update]);

  const currentSession = snapshot ? sessionForId(snapshot.sessionId) : undefined;
  const progress = snapshot ? getProgress(snapshot) : null;
  const interval = currentSession && progress ? currentSession.timeline[progress.intervalIndex] : undefined;
  const exercise = interval?.exerciseId ? exercises[interval.exerciseId] : undefined;
  const activeAssessment = !demo && currentSession && interval ? measurementsForDate(currentSession.date).find(item =>
    (item.kind === '30-second band curls' && interval.kind === 'work' && interval.exerciseId === 'band-curls' && interval.round === 1)
    || (item.kind === '30-second chair sit-to-stands' && interval.kind === 'work' && interval.exerciseId === 'sit-to-stands' && interval.round === 1)
    || (item.kind === '60-second seated marching' && interval.kind === 'finisher' && interval.label === 'Seated marching')
  ) : undefined;
  useEffect(() => {
    if (!snapshot || !progress || !currentSession) return;
    if (snapshot.status === 'complete') {
      if (lastCue.current !== 'complete') { lastCue.current = 'complete'; coach.current.say('Workout complete.'); }
      return;
    }
    if (snapshot.status !== 'running' || !interval) return;
    const key = `${snapshot.sessionId}:${progress.intervalIndex}`;
    if (lastCue.current !== key) {
      lastCue.current = key;
      if (interval.kind !== 'rest') {
        const name = interval.label ?? exercise?.name ?? 'Workout';
        coach.current.say(`${name}${interval.suggestedReps ? `, ${interval.suggestedReps} reps` : ''}.`);
      }
    }
  }, [snapshot, progress?.intervalIndex, currentSession, interval, exercise]);

  const completeDates = new Set(records.filter(r => r.status === 'complete').map(r => recordDate(r.id)));
  const incompleteDates = new Set(records.filter(r => r.status === 'stopped').map(r => recordDate(r.id)));
  const completedPrimary = programSchedule.slice(0, 30).filter(s => completeDates.has(s.date)).length;
  const completedMinutes = records.filter(r => r.status === 'complete').reduce((n, r) => n + r.activeMs / 60000, 0);
  let longest = 0;
  let run = 0;
  let currentStreak = 0;
  for (const day of programSchedule) {
    if (day.date > today) break;
    if (completeDates.has(day.date)) { run++; longest = Math.max(longest, run); }
    else if (day.date < today) run = 0;
    if (day.date === today) currentStreak = run;
  }
  if (today > END) currentStreak = 0;
  const prescribed = getSessionForDate(today);
  const before = today < START;
  const hasCompleted = completeDates.has(today) || Boolean(snapshot && !demo && snapshot.status === 'complete' && recordDate(snapshot.sessionId) === today);
  const target = before ? getSessionForDate(START) : prescribed;
  const targetEquipment = target ? equipmentForSession(target) : [];
  const targetBandNotes = target ? [...new Set(target.exerciseIds.map(id => bandGuidance(id, bands)).filter((note): note is string => note !== null))] : [];
  const calendarPreview = calendarPreviewDate ? getSessionForDate(calendarPreviewDate) : undefined;
  const tomorrowDate = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return localDate(d); })();
  const tomorrow = getSessionForDate(tomorrowDate);

  const begin = async () => {
    if (!target || (!before && hasCompleted) || !db || starting) return;
    setStarting(true);
    try {
      if (!before && (await db.listSessions()).some(r => recordDate(r.id) === today && r.status === 'complete')) {
        await refresh(db);
        setReview(false);
        return;
      }
    const isDemo = before;
    demoRef.current = isDemo;
    setDemo(isDemo);
    lastCue.current = '';
    const next = createWorkout(target.timeline.map((item, index) => ({ id: String(index), seconds: item.durationSeconds })), Date.now(), { sessionId: `${target.date}|${uid()}|v2` });
    update(next, true);
    setReview(false);
    setScreen('workout');
    } catch (e) {
      setError(`Could not check workout history: ${String(e)}. Workout was not started.`);
    } finally { setStarting(false); }
  };

  const changeState = (action: 'pause' | 'resume' | 'stop') => {
    const current = stateRef.current;
    if (!current) return;
    coach.current.cancel();
    const next = action === 'pause' ? pause(current, Date.now()) : action === 'resume' ? resume(current, Date.now()) : stop(current, Date.now());
    if (action === 'resume') lastCue.current = '';
    update(next, true);
  };

  const saveMetric = async () => {
    if (!db || !metricValue.trim() || !Number.isFinite(Number(metricValue))) {
      setError('Enter a valid numeric measurement.'); return;
    }
    try {
      await db.saveMetric({ id: uid(), recordedAt: Date.now(), kind: metricKind, value: Number(metricValue), ...(metricUnit.trim() ? { unit: metricUnit.trim() } : {}) });
      setMetricValue(''); setMetricUnit(''); setError(''); await refresh(db);
    } catch (e) { setError(`Could not save measurement: ${String(e)}`); }
  };
  const saveAssessmentMetric = async (kind: string, value: number, notes: string, sessionId?: string) => {
    if (!db) throw new Error('Local storage is unavailable');
    await db.saveMetric({ id: uid(), recordedAt: Date.now(), kind, value, ...(notes ? { unit: notes } : {}), ...(sessionId ? { sessionId } : {}) });
    await refresh(db);
  };
  const exportJson = async () => {
    if (!db) return;
    try { await queue.current; download('big-los-backup.json', JSON.stringify(await db.exportBackup(Date.now()), null, 2), 'application/json'); }
    catch (e) { setError(`Backup failed: ${String(e)}`); }
  };
  const restore = async (file: File | undefined) => {
    if (!db || !file) return;
    try {
      await queue.current;
      const input = await file.text();
      const backup = validateBackup(input);
      const all = [...backup.sessions, ...(backup.snapshot ? [backup.snapshot] : [])];
      for (const item of all) {
        const id = 'sessionId' in item ? item.sessionId : item.id;
        const session = sessionForId(id);
        if (!session || item.intervals.length !== session.timeline.length ||
          item.intervals.some((interval, index) => interval.id !== String(index) || interval.seconds !== session.timeline[index].durationSeconds)) {
          throw new Error('Backup contains a session that does not match this program version.');
        }
      }
      await db.restoreBackup(input, 'merge');
      await refresh(db);
      setPlatformConfiguration(await db.loadPlatformSafetyConfiguration());
      setPlatformFormVersion(version => version + 1);
      setBands(await db.loadBandConfiguration());
      setBandFormVersion(version => version + 1);
      const restored = await db.loadSnapshot();
      stateRef.current = restored && !['complete', 'stopped'].includes(restored.status) ? restored : null;
      setSnapshot(stateRef.current);
      if (stateRef.current) setScreen('workout');
      setError('');
    } catch (e) { setError(`Restore failed or the restored data could not be refreshed; check your data before retrying: ${String(e)}`); }
  };
  const exportCsv = () => {
    const rows = [['Scheduled date', 'Workout', 'Status', 'Started', 'Ended', 'Active minutes', 'Completed exercise intervals'], ...records.map(r => { const session = sessionForId(r.id); return [recordDate(r.id), session?.title ?? 'Unknown', r.status, r.startedAt === null ? '' : new Date(r.startedAt).toISOString(), new Date(r.endedAt).toISOString(), (r.activeMs / 60000).toFixed(2), String(session?.timeline.slice(0, r.intervalIndex).filter(i => i.kind === 'work' || i.kind === 'tai-chi').length ?? 0)]; })];
    download('big-los-history.csv', rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n'), 'text/csv');
  };

  const liveWorkout = screen === 'workout' && snapshot !== null && !['complete', 'stopped'].includes(snapshot.status);
  const inPreparation = snapshot?.status === 'preparation' || snapshot?.resumePhase === 'preparation';
  return <main className={`app-shell${liveWorkout ? ' app-shell--workout' : ''}`}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">B</span><span>BIG LO'S<br /><small className="muted">NO DECISIONS. JUST SHOW UP.</small></span></div>
      <nav className="nav" aria-label="Main navigation">
        <button aria-current={screen === 'today' ? 'page' : undefined} disabled={screen === 'workout' && snapshot !== null && !['complete', 'stopped'].includes(snapshot.status)} onClick={() => setScreen('today')}>Today</button>
        <button aria-current={screen === 'history' ? 'page' : undefined} disabled={screen === 'workout' && snapshot !== null && !['complete', 'stopped'].includes(snapshot.status)} onClick={() => setScreen('history')}>Progress</button>
        {screen !== 'workout' && snapshot && !['complete', 'stopped'].includes(snapshot.status) && <button onClick={() => setScreen('workout')}>Return to workout</button>}
      </nav>
    </header>
    {error && <p className="notice error" role="alert">{error}</p>}
    {notice && <p className="notice" role="status">{notice}</p>}
    {audioUnavailable && <p className="notice" role="status">Audio coaching or cues are unavailable. Follow the on-screen instructions and timer.</p>}
    {screen === 'today' && <>
      <section className="hero">
        <div><div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
          <h1>Show up.<br />We'll take it from here.</h1>
          <p className="muted">One day. One plan. Thirty minutes for yourself.</p></div>
        <div className="hero-art" aria-hidden="true"><span>30</span></div>
      </section>
      <div className="grid">
        <div className="card"><span className="eyebrow">Current streak</span><br /><strong>{currentStreak} days</strong></div>
        <div className="card"><span className="eyebrow">Challenge complete</span><br /><strong>{Math.round(completedPrimary / 30 * 100)}%</strong></div>
        <div className="card"><span className="eyebrow">Completed minutes</span><br /><strong>{Math.round(completedMinutes)}</strong></div>
      </div>
      <section className="card workout-card">
        <div className="eyebrow">{before ? 'Program begins December 1, 2026' : prescribed ? `Challenge ${today <= '2026-12-30' ? `day ${Number(today.slice(-2))} of 30` : 'recovery and assessment'}` : 'Program complete'}</div>
        <h2>{before ? 'Your first day is almost here.' : prescribed?.title ?? 'Your scheduled program has ended.'}</h2>
        {target && <><p className="muted">30 minutes · {target.code === 'E' ? 'Recovery' : 'Moderate intensity'} · {targetEquipment.join(', ')}</p>
          {!before && today <= '2026-12-30' && <p className="muted">Training phase: {Number(today.slice(-2)) > 28 ? 'Reassessment' : `week ${Math.ceil(Number(today.slice(-2)) / 7)}`}</p>}
          {before && <p>Explore a clearly labeled demonstration. It will not be saved to your history.</p>}
          {hasCompleted && <p>Today's workout is complete. {tomorrow ? `Tomorrow: ${tomorrow.title}.` : 'Your program is complete.'}</p>}
          {snapshot && !['complete', 'stopped'].includes(snapshot.status) ? <button className="button-primary" onClick={() => setScreen('workout')}>Return to workout</button> : !hasCompleted && <button className="button-primary" disabled={!db} onClick={() => setReview(true)}>{before ? 'Start demonstration' : "Start today's workout"}</button>}
          <div className="actions"><button className="button-secondary" aria-expanded={todayPreview} aria-controls={todayPreview ? 'workout-preview' : undefined} onClick={() => setTodayPreview(value => !value)}>{before ? 'Preview December 1 workout' : "Preview today's workout"}</button></div>
        </>}
      </section>
      {todayPreview && target && <WorkoutPreview session={target} bands={bands} onClose={() => setTodayPreview(false)} />}
      <section className="card section" aria-labelledby="reminder-title">
        <h2 id="reminder-title">Weekday workout reminders</h2>
        <p>Get a 9:30 a.m. reminder for the 10 a.m. workout, Monday through Friday from December 1, 2026 through January 1, 2027, in your calendar's local time.</p>
        <p className="muted">Download and open the calendar file on your phone, then add it and enable calendar notifications. This creates a separate recurring event; it does not change your existing calendar block. Check that your calendar retains its 30-minute alert. Browser apps cannot reliably schedule phone alerts while closed.</p>
        <button className="button-secondary" onClick={() => {
          try { download('big-los-weekday-reminders.ics', weekdayReminderCalendar(new Date()), 'text/calendar;charset=utf-8'); }
          catch (e) { setError(`Could not download reminders: ${String(e)}`); }
        }}>Download weekday calendar reminders</button>
      </section>
      <p className="notice">{safety}</p>
      {review && <dialog ref={reviewRef} className="workout-preview preparation-dialog" aria-labelledby="ready-title" onClose={() => setReview(false)}>
        <h2 id="ready-title">Before you begin</h2>
        {db && <WeeklyWeighIn recordedThisWeek={weightRecordedThisWeek(metrics, new Date())} onSave={async value => {
          await db.saveMetric({ id: uid(), recordedAt: Date.now(), kind: 'Body weight', value, unit: 'lb' });
          await refresh(db);
        }} />}
        <p>{safety}</p><p>Use a stable weight-rated chair without wheels, clear your space, and inspect bands for damage. Change positions slowly. The vibration platform is unavailable: manufacturer limits and clearance have not been verified.</p>
        <p><strong>Equipment:</strong> {targetEquipment.join(', ')}. A five-second preparation follows; it is not part of your 30 minutes.</p>
        {targetBandNotes.map(note => <p key={note}><strong>Band:</strong> {note}</p>)}
        {db && targetBandNotes.length > 0 && <details><summary>Set up verified band colors</summary>
          <BandConfigurationForm key={bandFormVersion} initial={bands} onSave={async value => { await db.saveBandConfiguration(value); setBands(value); }}
            onClear={async () => { await db.clearBandConfiguration(); setBands(null); setBandFormVersion(version => version + 1); }} />
        </details>}
        {!before && measurementsForDate(today).map(item => <p key={item.kind}>Optional: {item.instructions} Do not rush or exert maximally; record it after the workout.</p>)}
        <div className="actions"><button className="button-primary" disabled={starting} onClick={() => void begin()}>Begin preparation</button><button className="button-secondary" onClick={() => reviewRef.current?.close()}>Not now</button></div>
      </dialog>}
    </>}
    {screen === 'workout' && snapshot && currentSession && progress && <>
      <section className={liveWorkout ? `live-workout${snapshot.status === 'paused' || snapshot.status === 'interrupted' ? ' live-workout--paused' : ''}` : 'section'}>
        {snapshot.status === 'complete' || snapshot.status === 'stopped' ? <>
          <div className="eyebrow">{demo ? 'Demonstration · not saved' : currentSession.title} · {snapshot.status}</div>
          <h1>{snapshot.status === 'complete' ? 'You showed up.' : 'Workout stopped.'}</h1>
          <p>{snapshot.status === 'complete' ? 'Your 30-minute session is complete.' : `${formatTime(snapshot.activeMs)} of activity recorded as incomplete.`}</p>
          <p>{demo ? 'This demonstration does not affect history.' : saved ? 'Saved on this device.' : 'Saving on this device…'}</p>
          {snapshot.status === 'complete' && !demo && <p>{tomorrow ? `Tomorrow: ${tomorrow.title}.` : 'Your scheduled program is complete.'}</p>}
          <button className="button-primary" onClick={() => setScreen('today')}>Back to today</button>
          {snapshot.status === 'complete' && !demo && <button className="button-secondary" onClick={() => setScreen('history')}>View progress and assessments</button>}
          {snapshot.status === 'complete' && !demo && saved && <AssessmentCapture date={currentSession.date} sessionId={snapshot.sessionId} onSave={saveAssessmentMetric} />}
          {snapshot.status === 'complete' && !demo && saved && currentSession.assessment === 'final' && <AssessmentReport metrics={metrics} completedPrimary={completedPrimary} completedMinutes={completedMinutes} onSave={saveAssessmentMetric} />}
        </> : <>
          <div className="live-heading">
            <span className="eyebrow">{demo ? 'Demonstration · not saved' : currentSession.title} · {inPreparation ? 'Get ready' : `${interval?.kind ?? ''}${interval?.round ? ` · round ${interval.round} of 3` : ''}`}</span>
            <span className="muted">Total {formatTime(progress.remainingMs)}</span>
          </div>
          <div className="progress-track" role="progressbar" aria-label="Workout progress" aria-valuemin={0} aria-valuemax={1800} aria-valuenow={Math.floor(progress.activeMs / 1000)}><div className="progress-fill" style={{ width: `${progress.activeMs / progress.totalMs * 100}%` }} /></div>
          <div className="live-primary">
            <h2>{inPreparation ? 'Preparation' : interval?.kind === 'rest' ? 'Recovery' : interval?.label ?? exercise?.name ?? 'Workout'}</h2>
            <div className="timer" aria-label="Time remaining">{formatTime(inPreparation ? progress.preparationRemainingMs : progress.intervalRemainingMs)}</div>
            {interval?.suggestedReps && !inPreparation && <p className="rep-target">{interval.suggestedReps} reps suggested</p>}
            {exercise && interval?.kind !== 'rest' && !inPreparation && <div className="workout-visual"><ExerciseIllustration name={exercise.name} /></div>}
            <div className="instruction live-instruction" aria-live="polite">
              {inPreparation ? 'Settle into a stable position and get ready.' : interval?.kind === 'rest' ? 'Recover and prepare for the next movement.' : exercise ? exercise.instructions[0] : interval?.guidance}
            </div>
            {interval?.suggestedReps && !inPreparation && <p className="rep-note">Move with control; stop when the timer ends. When alternating, count each side as one rep.</p>}
            {exercise && interval?.kind !== 'rest' && !inPreparation && bandLabel(exercise.id, bands) && <p className="live-band">{bandLabel(exercise.id, bands)}</p>}
            <p className="live-next muted">Next: {(() => { const next = currentSession.timeline[progress.intervalIndex + 1]; return !next ? 'Completion' : next.kind === 'rest' ? 'Recovery' : next.label ?? (next.exerciseId ? exercises[next.exerciseId].name : next.kind); })()}</p>
          </div>
          {snapshot.status === 'interrupted' && <p className="live-status" role="status">Workout paused because the app was inactive or reopened. No unobserved time was counted. Resume when ready.</p>}
          {snapshot.status === 'paused' && <p className="live-status" role="status">Paused. Your timer is not running.</p>}
          <p className="live-safety">Breathe normally · Talk comfortably · Stop if unwell</p>
          <div className="live-controls">
            {snapshot.status === 'paused' || snapshot.status === 'interrupted' ? <button className="button-primary" onClick={() => changeState('resume')}>Resume</button> : <button className="button-primary" onClick={() => changeState('pause')}>Pause</button>}
            <button className="button-secondary button-danger" onClick={() => changeState('stop')}>Stop workout</button>
            <button className="button-secondary" onClick={() => { const next = !muted; setMuted(next); coach.current.setMuted(next); }}>{muted ? 'Unmute' : 'Mute'}</button>
            <button className="button-secondary" onClick={() => { if (snapshot.status === 'running' || snapshot.status === 'preparation') changeState('pause'); setDetailsOpen(true); }}>Instructions &amp; safety</button>
          </div>
          {detailsOpen && <dialog ref={detailsRef} className="workout-preview" aria-labelledby="instruction-title" onClose={() => setDetailsOpen(false)}>
            <div className="preview-toolbar"><button className="button-secondary" onClick={() => detailsRef.current?.close()}>Close instructions</button></div>
            <h2 id="instruction-title">Instructions &amp; safety</h2>
            <p>Your workout is paused. Close this window and press Resume when ready.</p>
            <p>{safety}</p>
            {interval?.suggestedReps && <p>Ten reps are a suggestion, not a requirement. Move at a controlled pace, count each side as one rep when alternating, and stop when the interval ends. Never rush to meet a target.</p>}
            {!inPreparation && <><p>{interval?.guidance}</p>{exercise && interval?.kind !== 'rest' && <><ExerciseIllustration name={exercise.name} /><p><strong>Start:</strong> {exercise.positioning}</p><ol>{exercise.instructions.map(step => <li key={step}>{step}</li>)}</ol><p><strong>Breathing:</strong> {exercise.breathing}</p><p><strong>Form:</strong> Avoid {exercise.mistakes.join(' and ').toLowerCase()}.</p><p><strong>Resistance:</strong> {exercise.resistance}</p>{bandGuidance(exercise.id, bands) && <p><strong>Band:</strong> {bandGuidance(exercise.id, bands)}</p>}<p><strong>Safety:</strong> {exercise.safety}</p></>}</>}
            {activeAssessment && <p><strong>Optional:</strong> {activeAssessment.instructions} Do not rush or exert maximally.</p>}
            <button className="button-secondary button-danger" onClick={() => { detailsRef.current?.close(); setDetailsOpen(false); changeState('stop'); }}>Stop workout</button>
          </dialog>}
        </>}
      </section>
    </>}
    {screen === 'history' && <section className="section">
      <div className="eyebrow">Your consistency</div><h1>Progress, not perfection.</h1>
      <div className="grid"><div className="card"><span className="eyebrow">Completed / remaining</span><br /><strong>{completedPrimary} / {30 - completedPrimary}</strong></div><div className="card"><span className="eyebrow">Longest streak</span><br /><strong>{longest} days</strong></div><div className="card"><span className="eyebrow">Completed minutes</span><br /><strong>{Math.round(completedMinutes)}</strong></div></div>
      <div className="section"><h2>Program calendar</h2><p className="muted">Select a day to preview its workout. Green: complete · outlined: missed or incomplete · lime border: today · underline: recovery</p>
        <div className="calendar">{programSchedule.map(day => {
          const status = completeDates.has(day.date) ? 'Done' : incompleteDates.has(day.date) ? 'Incomplete' : day.date < today ? 'Missed' : day.date === today ? 'Today' : 'Upcoming';
          return <button type="button" key={day.date} className={`day ${completeDates.has(day.date) ? 'completed' : incompleteDates.has(day.date) ? 'incomplete' : day.date < today ? 'missed' : 'upcoming'} ${day.date === today ? 'current' : ''} ${day.code === 'E' ? 'recovery' : ''}`} aria-label={`${day.date}: ${day.title}, ${status}`} aria-expanded={calendarPreviewDate === day.date} aria-controls={calendarPreviewDate === day.date ? 'workout-preview' : undefined} onClick={() => setCalendarPreviewDate(current => current === day.date ? null : day.date)}><strong>{day.date.slice(5)}</strong><br />{status}</button>;
        })}</div>
        {calendarPreview && <WorkoutPreview session={calendarPreview} bands={bands} onClose={() => setCalendarPreviewDate(null)} />}
      </div>
      <div className="section"><h2>Weekly completion</h2><div className="grid">{[0, 1, 2, 3].map(week => { const days = programSchedule.slice(week * 7, week * 7 + 7); return <div className="card" key={week}><span className="eyebrow">Week {week + 1}</span><br /><strong>{days.filter(day => completeDates.has(day.date)).length} / 7</strong></div>; })}</div></div>
      <div className="section"><h2>Session history</h2><div className="table-wrap"><table><thead><tr><th>Scheduled</th><th>Workout</th><th>Status</th><th>Started / ended</th><th>Active time</th><th>Exercise intervals</th></tr></thead><tbody>{records.slice().sort((a, b) => b.createdAt - a.createdAt).map(r => { const session = getSessionForDate(recordDate(r.id)); const completed = session?.timeline.slice(0, r.intervalIndex).filter(i => i.kind === 'work' || i.kind === 'tai-chi').length ?? 0; return <tr key={r.id}><td>{recordDate(r.id)}</td><td>{session?.title ?? 'Unknown'}</td><td>{r.status === 'complete' ? 'Complete' : 'Incomplete'}</td><td>{r.startedAt === null ? 'Not started' : new Date(r.startedAt).toLocaleString()}<br />{new Date(r.endedAt).toLocaleString()}</td><td>{formatTime(r.activeMs)}</td><td>{completed} / 15</td></tr>; })}</tbody></table></div>{records.length === 0 && <p className="muted">No sessions recorded yet.</p>}</div>
      <WeightTracker metrics={metrics} />
      {db && <details className="section card"><summary>Resistance band guidance</summary>
        <BandConfigurationForm key={bandFormVersion} initial={bands} onSave={async value => { await db.saveBandConfiguration(value); setBands(value); }}
          onClear={async () => { await db.clearBandConfiguration(); setBands(null); setBandFormVersion(version => version + 1); }} />
      </details>}
      <div className="section card"><h2>Optional measurements</h2><p className="muted">Measurements never block a workout. Use the same timing, form and resistance for comparisons; do not exert maximally. Baseline: upper body Dec 1, lower body Dec 2, seated marching Dec 3. Reassess Dec 29 and 30.</p>
        <label htmlFor="metric">Measurement</label><select id="metric" value={metricKind} onChange={e => setMetricKind(e.target.value)}>{['Body weight', 'Waist', 'Resting heart rate', '30-second chair sit-to-stands', '30-second band curls', '60-second seated marching', 'Energy'].map(x => <option key={x}>{x}</option>)}</select>
        <label htmlFor="metric-value">Value</label><input id="metric-value" inputMode="decimal" value={metricValue} onChange={e => setMetricValue(e.target.value)} />
        <label htmlFor="metric-unit">Unit or resistance notes (optional)</label><input id="metric-unit" value={metricUnit} onChange={e => setMetricUnit(e.target.value)} />
        <div className="actions"><button className="button-secondary" onClick={() => void saveMetric()}>Save measurement</button></div>
        {metrics.map(m => <p key={m.id}>{new Date(m.recordedAt).toLocaleDateString()}: {m.kind} — {m.value} {m.unit}</p>)}
      </div>
      {today >= END ? <AssessmentReport metrics={metrics} completedPrimary={completedPrimary} completedMinutes={completedMinutes} onSave={saveAssessmentMetric} /> : <div className="section card"><h2>Baseline and reassessment</h2><p className="muted">Only entries from the prescribed dates with matching notes are compared. For curls, band and grip notes are required. These observations are optional and self-reported.</p>
        {compareAssessments(metrics).map(({ assessment, baseline, reassessment, comparable }) => <p key={assessment.kind}><strong>{assessment.kind}:</strong> {baseline ? `${baseline.value} ${baseline.unit ?? ''}` : 'No baseline'} → {reassessment ? `${reassessment.value} ${reassessment.unit ?? ''}` : 'No reassessment'}{baseline && reassessment && !comparable ? ' (notes differ or required band details are missing; not directly comparable)' : ''}</p>)}
      </div>}
      {db && <details className="section card"><summary>Vibration platform safety details</summary>
        <PlatformConfigurationForm key={platformFormVersion} initialConfiguration={platformConfiguration}
          onSave={async configuration => { await db.savePlatformSafetyConfiguration(configuration); setPlatformConfiguration(configuration); }}
          onClear={async () => { await db.clearPlatformSafetyConfiguration(); setPlatformConfiguration(null); setPlatformFormVersion(version => version + 1); }} />
      </details>}
      <div className="section card"><h2>Your data stays here</h2><p>Browser data can be removed or evicted. Keep an unencrypted backup somewhere private.</p><div className="actions"><button className="button-secondary" onClick={() => void exportJson()}>Export JSON backup</button><button className="button-secondary" onClick={exportCsv}>Export CSV history</button></div><label htmlFor="restore">Restore JSON backup (merges records)</label><input id="restore" type="file" accept="application/json,.json" onChange={e => { void restore(e.target.files?.[0]); e.target.value = ''; }} /></div>
    </section>}
  </main>;
}

export default App;
