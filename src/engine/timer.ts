/** All times are integer wall-clock milliseconds. Only ticks confirm elapsed time. */
export interface WorkoutInterval {
  id: string;
  seconds: number;
}

export type WorkoutStatus =
  | "preparation"
  | "running"
  | "paused"
  | "interrupted"
  | "complete"
  | "stopped";
export type WorkoutPhase = "preparation" | "running";
export type InterruptionReason = "reload" | "tick-gap" | "clock-reversed" | "manual";

export interface WorkoutSnapshot {
  version: 1;
  sessionId: string;
  intervals: WorkoutInterval[];
  status: WorkoutStatus;
  activeMs: number;
  intervalIndex: number;
  preparationRemainingMs: number;
  resumePhase: WorkoutPhase | null;
  lastTickAt: number | null;
  gapToleranceMs: number;
  createdAt: number;
  startedAt: number | null;
  endedAt: number | null;
  interruptionReason: InterruptionReason | null;
}

export interface SessionRecord {
  id: string;
  status: "complete" | "stopped";
  intervals: WorkoutInterval[];
  activeMs: number;
  totalMs: number;
  intervalIndex: number;
  createdAt: number;
  startedAt: number | null;
  endedAt: number;
}

const PREPARATION_MS = 5_000;
const DEFAULT_GAP_TOLERANCE_MS = 3_000;

function integer(value: unknown, name: string, minimum = 0): asserts value is number {
  if (!Number.isSafeInteger(value) || (value as number) < minimum) {
    throw new TypeError(`${name} must be a safe integer >= ${minimum}`);
  }
}

function text(value: unknown, name: string): asserts value is string {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${name} is required`);
}

function object(value: unknown): asserts value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("Expected an object");
  }
}

export function totalDurationMs(intervals: readonly WorkoutInterval[]): number {
  if (!Array.isArray(intervals) || intervals.length === 0) {
    throw new TypeError("At least one interval is required");
  }
  let total = 0;
  for (const interval of intervals) {
    object(interval);
    text(interval.id, "Interval id");
    if (typeof interval.seconds !== "number" || interval.seconds <= 0) {
      throw new TypeError("Interval seconds must be positive");
    }
    integer(interval.seconds * 1_000, "Interval milliseconds", 1);
    total += interval.seconds * 1_000;
    integer(total, "Total milliseconds", 1);
  }
  return total;
}

function indexAt(intervals: readonly WorkoutInterval[], activeMs: number): number {
  let end = 0;
  for (let index = 0; index < intervals.length; index++) {
    end += intervals[index].seconds * 1_000;
    if (activeMs < end) return index;
  }
  return intervals.length;
}

/** Validate untrusted JSON without coercion; returns a detached, canonical copy. */
export function validateSnapshot(value: unknown): WorkoutSnapshot {
  object(value);
  if (value.version !== 1) throw new TypeError("Unsupported snapshot version");
  text(value.sessionId, "Session id");
  const intervals = value.intervals as WorkoutInterval[];
  const total = totalDurationMs(intervals);
  integer(value.activeMs, "Active milliseconds");
  integer(value.intervalIndex, "Interval index");
  integer(value.preparationRemainingMs, "Preparation milliseconds");
  integer(value.gapToleranceMs, "Gap tolerance", 1);
  integer(value.createdAt, "Created timestamp");
  for (const name of ["lastTickAt", "startedAt", "endedAt"] as const) {
    if (value[name] !== null) integer(value[name], name);
  }
  const statuses: unknown[] = [
    "preparation", "running", "paused", "interrupted", "complete", "stopped",
  ];
  if (!statuses.includes(value.status)) throw new TypeError("Invalid workout status");
  const ticking = value.status === "preparation" || value.status === "running";
  const suspended = value.status === "paused" || value.status === "interrupted";
  const terminal = value.status === "complete" || value.status === "stopped";
  if (ticking !== (value.lastTickAt !== null)) throw new TypeError("Invalid tick anchor");
  if (suspended) {
    if (value.resumePhase !== "preparation" && value.resumePhase !== "running") {
      throw new TypeError("Suspended workouts need a resume phase");
    }
  } else if (value.resumePhase !== null) throw new TypeError("Unexpected resume phase");
  if (value.status === "interrupted") {
    if (!["reload", "tick-gap", "clock-reversed", "manual"].includes(
      value.interruptionReason as string,
    )) throw new TypeError("Invalid interruption reason");
  } else if (value.interruptionReason !== null) throw new TypeError("Unexpected interruption reason");
  if (terminal !== (value.endedAt !== null)) throw new TypeError("Invalid end timestamp");
  if (value.activeMs > total || value.intervalIndex !== indexAt(intervals, value.activeMs)) {
    throw new TypeError("Inconsistent interval progress");
  }
  if ((value.status === "complete") !== (value.activeMs === total)) {
    throw new TypeError("Only fully confirmed workouts can be complete");
  }
  const phase = suspended ? value.resumePhase : value.status;
  if (value.preparationRemainingMs > PREPARATION_MS ||
      (value.preparationRemainingMs > 0 && (value.activeMs !== 0 || value.startedAt !== null)) ||
      (phase === "preparation" && value.preparationRemainingMs === 0) ||
      (phase === "running" && value.preparationRemainingMs !== 0) ||
      (value.preparationRemainingMs === 0 && value.startedAt === null)) {
    throw new TypeError("Inconsistent preparation progress");
  }
  return {
    version: 1,
    sessionId: value.sessionId,
    intervals: intervals.map(({ id, seconds }) => ({ id, seconds })),
    status: value.status as WorkoutStatus,
    activeMs: value.activeMs,
    intervalIndex: value.intervalIndex,
    preparationRemainingMs: value.preparationRemainingMs,
    resumePhase: value.resumePhase as WorkoutPhase | null,
    lastTickAt: value.lastTickAt as number | null,
    gapToleranceMs: value.gapToleranceMs,
    createdAt: value.createdAt,
    startedAt: value.startedAt as number | null,
    endedAt: value.endedAt as number | null,
    interruptionReason: value.interruptionReason as InterruptionReason | null,
  };
}

export function createWorkout(
  intervals: readonly WorkoutInterval[],
  now: number,
  options: { sessionId: string; gapToleranceMs?: number },
): WorkoutSnapshot {
  return validateSnapshot({
    version: 1,
    sessionId: options.sessionId,
    intervals,
    status: "preparation",
    activeMs: 0,
    intervalIndex: 0,
    preparationRemainingMs: PREPARATION_MS,
    resumePhase: null,
    lastTickAt: now,
    gapToleranceMs: options.gapToleranceMs ?? DEFAULT_GAP_TOLERANCE_MS,
    createdAt: now,
    startedAt: null,
    endedAt: null,
    interruptionReason: null,
  });
}

/** Never extrapolates across an unconfirmed gap, even if it would finish the workout. */
export function tick(snapshot: WorkoutSnapshot, now: number): WorkoutSnapshot {
  const state = validateSnapshot(snapshot);
  integer(now, "Tick timestamp");
  if (state.lastTickAt === null) return state;
  let elapsed = now - state.lastTickAt;
  if (elapsed < 0 || elapsed > state.gapToleranceMs) {
    return {
      ...state,
      status: "interrupted",
      resumePhase: state.status as WorkoutPhase,
      lastTickAt: null,
      interruptionReason: elapsed < 0 ? "clock-reversed" : "tick-gap",
    };
  }
  if (state.status === "preparation") {
    const consumed = Math.min(elapsed, state.preparationRemainingMs);
    state.preparationRemainingMs -= consumed;
    elapsed -= consumed;
    if (state.preparationRemainingMs === 0) {
      state.status = "running";
      state.startedAt = now - elapsed;
    }
  }
  if (state.status === "running") {
    const total = totalDurationMs(state.intervals);
    const consumed = Math.min(elapsed, total - state.activeMs);
    state.activeMs += consumed;
    state.intervalIndex = indexAt(state.intervals, state.activeMs);
    if (state.activeMs === total) {
      state.status = "complete";
      state.endedAt = now - (elapsed - consumed);
      state.lastTickAt = null;
      return state;
    }
  }
  state.lastTickAt = now;
  return state;
}

/** Pause confirms the short delta to now; a suspicious delta remains interrupted. */
export function pause(snapshot: WorkoutSnapshot, now: number): WorkoutSnapshot {
  const state = tick(snapshot, now);
  if (state.status !== "preparation" && state.status !== "running") return state;
  return { ...state, status: "paused", resumePhase: state.status, lastTickAt: null };
}

/** For visibility/page lifecycle events: preserves only the last confirmed tick. */
export function interrupt(snapshot: WorkoutSnapshot): WorkoutSnapshot {
  const state = validateSnapshot(snapshot);
  if (state.status !== "preparation" && state.status !== "running") return state;
  return {
    ...state, status: "interrupted", resumePhase: state.status,
    interruptionReason: "manual", lastTickAt: null,
  };
}

export function resume(snapshot: WorkoutSnapshot, now: number): WorkoutSnapshot {
  const state = validateSnapshot(snapshot);
  integer(now, "Resume timestamp");
  if (state.status !== "paused" && state.status !== "interrupted") return state;
  return {
    ...state, status: state.resumePhase!, resumePhase: null,
    lastTickAt: now, interruptionReason: null,
  };
}

/** Terminal states cannot be resumed. Persist the result with storage.saveProgress. */
export function stop(snapshot: WorkoutSnapshot, now: number): WorkoutSnapshot {
  const state = tick(snapshot, now);
  if (state.status === "complete" || state.status === "stopped") return state;
  return {
    ...state, status: "stopped", lastTickAt: null, resumePhase: null,
    interruptionReason: null, endedAt: now,
  };
}

/** No clock argument deliberately: time outside this process is never credited. */
export function restoreSnapshot(value: unknown): WorkoutSnapshot {
  const state = validateSnapshot(value);
  if (state.status !== "preparation" && state.status !== "running") return state;
  return { ...interrupt(state), interruptionReason: "reload" };
}

export function getProgress(snapshot: WorkoutSnapshot) {
  const state = validateSnapshot(snapshot);
  const totalMs = totalDurationMs(state.intervals);
  const interval = state.intervals[state.intervalIndex] ?? null;
  const precedingMs = state.intervals.slice(0, state.intervalIndex)
    .reduce((sum, item) => sum + item.seconds * 1_000, 0);
  const intervalElapsedMs = interval ? state.activeMs - precedingMs : 0;
  return {
    totalMs,
    activeMs: state.activeMs,
    remainingMs: totalMs - state.activeMs,
    intervalIndex: state.intervalIndex,
    interval,
    intervalElapsedMs,
    intervalRemainingMs: interval ? interval.seconds * 1_000 - intervalElapsedMs : 0,
    preparationRemainingMs: state.preparationRemainingMs,
  };
}

export function toSessionRecord(snapshot: WorkoutSnapshot): SessionRecord {
  const state = validateSnapshot(snapshot);
  if (state.status !== "complete" && state.status !== "stopped") {
    throw new TypeError("Only complete or stopped workouts can be archived");
  }
  return {
    id: state.sessionId, status: state.status, intervals: state.intervals,
    activeMs: state.activeMs, totalMs: totalDurationMs(state.intervals),
    intervalIndex: state.intervalIndex, createdAt: state.createdAt,
    startedAt: state.startedAt, endedAt: state.endedAt!,
  };
}

export function validateSessionRecord(value: unknown): SessionRecord {
  object(value);
  if (value.status !== "complete" && value.status !== "stopped") {
    throw new TypeError("Invalid session status");
  }
  const total = totalDurationMs(value.intervals as WorkoutInterval[]);
  if (value.totalMs !== total) throw new TypeError("Inconsistent session duration");
  // Reuse snapshot invariants, including completion and interval boundaries.
  return toSessionRecord(validateSnapshot({
    version: 1, sessionId: value.id, intervals: value.intervals, status: value.status,
    activeMs: value.activeMs, intervalIndex: value.intervalIndex,
    preparationRemainingMs: value.startedAt === null ? PREPARATION_MS : 0,
    resumePhase: null, lastTickAt: null, gapToleranceMs: DEFAULT_GAP_TOLERANCE_MS,
    createdAt: value.createdAt, startedAt: value.startedAt, endedAt: value.endedAt,
    interruptionReason: null,
  }));
}
