import {
  restoreSnapshot, toSessionRecord, validateSessionRecord, validateSnapshot,
  type SessionRecord, type WorkoutSnapshot,
} from "./timer";

/** Optional user-entered measurements; never inferred from elapsed workout time. */
export interface MetricRecord {
  id: string;
  recordedAt: number;
  kind: string;
  value: number;
  unit?: string;
  sessionId?: string;
}

/** All information is user-reported, not independently verified. */
export interface PlatformSafetyConfiguration {
  manufacturer: string;
  model: string;
  userWeight: number;
  ratedCapacity: number;
  weightUnit: "kg" | "lb";
  manualSource: string;
  manufacturerLimits: string;
  manualReviewed: boolean;
  clinicianClearance: boolean;
}

export const BAND_COLORS = ["green", "red", "blue", "yellow", "black"] as const;
export type BandColor = typeof BAND_COLORS[number];
export interface BandConfiguration {
  manufacturer: string;
  longBand: BandColor | null;
  loopBand: BandColor | null;
}

export function validateBandConfiguration(value: unknown): BandConfiguration {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError("Invalid band configuration");
  const item = value as BandConfiguration;
  const isColor = (color: unknown): color is BandColor | null =>
    color === null || (typeof color === "string" && BAND_COLORS.some(candidate => candidate === color));
  if (typeof item.manufacturer !== "string" || !item.manufacturer.trim() || item.manufacturer.length > 200 ||
      !isColor(item.longBand) || !isColor(item.loopBand) || (!item.longBand && !item.loopBand)) {
    throw new TypeError("Invalid band configuration fields");
  }
  return { manufacturer: item.manufacturer.trim(), longBand: item.longBand, loopBand: item.loopBand };
}

export interface WorkoutBackup {
  format: "workout-backup";
  version: 3;
  exportedAt: number;
  sessions: SessionRecord[];
  snapshot: WorkoutSnapshot | null;
  metrics: MetricRecord[];
  platformSafetyConfiguration: PlatformSafetyConfiguration | null;
  bandConfiguration: BandConfiguration | null;
}

export function validatePlatformSafetyConfiguration(value: unknown): PlatformSafetyConfiguration {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("Invalid platform configuration");
  }
  const item = value as PlatformSafetyConfiguration;
  const text = (value: unknown, max: number): value is string =>
    typeof value === "string" && value.trim().length > 0 && value.length <= max;
  if (!text(item.manufacturer, 200) || !text(item.model, 200) ||
      !text(item.manualSource, 1000) || !text(item.manufacturerLimits, 4000) ||
      typeof item.userWeight !== "number" || !Number.isFinite(item.userWeight) || item.userWeight <= 0 ||
      typeof item.ratedCapacity !== "number" || !Number.isFinite(item.ratedCapacity) || item.ratedCapacity <= 0 ||
      (item.weightUnit !== "kg" && item.weightUnit !== "lb") ||
      typeof item.manualReviewed !== "boolean" || typeof item.clinicianClearance !== "boolean") {
    throw new TypeError("Invalid platform configuration fields");
  }
  return {
    manufacturer: item.manufacturer.trim(), model: item.model.trim(),
    userWeight: item.userWeight, ratedCapacity: item.ratedCapacity, weightUnit: item.weightUnit,
    manualSource: item.manualSource.trim(), manufacturerLimits: item.manufacturerLimits.trim(),
    manualReviewed: item.manualReviewed, clinicianClearance: item.clinicianClearance,
  };
}

export class WorkoutStorageError extends Error {
  readonly operation: string;
  readonly cause: unknown;

  constructor(operation: string, cause: unknown) {
    super(`Workout storage ${operation} failed: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = "WorkoutStorageError";
    this.operation = operation;
    this.cause = cause;
  }
}

function validateMetric(value: unknown): MetricRecord {
  if (!value || typeof value !== "object") throw new TypeError("Invalid metric");
  const item = value as MetricRecord;
  if (typeof item.id !== "string" || !item.id.trim() ||
      typeof item.kind !== "string" || !item.kind.trim() ||
      !Number.isSafeInteger(item.recordedAt) || item.recordedAt < 0 ||
      typeof item.value !== "number" || !Number.isFinite(item.value) ||
      (item.unit !== undefined && typeof item.unit !== "string") ||
      (item.sessionId !== undefined && (typeof item.sessionId !== "string" || !item.sessionId.trim()))) {
    throw new TypeError("Invalid metric fields");
  }
  return {
    id: item.id, kind: item.kind, recordedAt: item.recordedAt, value: item.value,
    ...(item.unit === undefined ? {} : { unit: item.unit }),
    ...(item.sessionId === undefined ? {} : { sessionId: item.sessionId }),
  };
}

/** Accept a parsed object or JSON text. Validation finishes before any writes. */
export function validateBackup(input: unknown): WorkoutBackup {
  const value = typeof input === "string" ? JSON.parse(input) : input;
  if (!value || typeof value !== "object" || value.format !== "workout-backup" ||
      (value.version !== 1 && value.version !== 2 && value.version !== 3) ||
      !Number.isSafeInteger(value.exportedAt) || value.exportedAt < 0 ||
      !Array.isArray(value.sessions) || !Array.isArray(value.metrics)) {
    throw new TypeError("Invalid or unsupported workout backup");
  }
  const sessions = (value.sessions as unknown[]).map(validateSessionRecord);
  const metrics = (value.metrics as unknown[]).map(validateMetric);
  for (const records of [sessions, metrics]) {
    if (new Set(records.map((record) => record.id)).size !== records.length) {
      throw new TypeError("Duplicate record ids in backup");
    }
  }
  return {
    format: "workout-backup", version: 3, exportedAt: value.exportedAt,
    sessions, metrics,
    snapshot: value.snapshot === null ? null : validateSnapshot(value.snapshot),
    platformSafetyConfiguration: value.version === 1 || value.platformSafetyConfiguration === null
      ? null : validatePlatformSafetyConfiguration(value.platformSafetyConfiguration),
    bandConfiguration: value.version < 3 || value.bandConfiguration === null
      ? null : validateBandConfiguration(value.bandConfiguration),
  };
}

const STORES = ["sessions", "snapshot", "metrics"] as const;
type StoreName = typeof STORES[number];

export interface WorkoutStorage {
  saveSession(record: SessionRecord): Promise<void>;
  getSession(id: string): Promise<SessionRecord | null>;
  listSessions(): Promise<SessionRecord[]>;
  deleteSession(id: string): Promise<void>;
  saveSnapshot(snapshot: WorkoutSnapshot): Promise<void>;
  /** Atomically save the snapshot and, if terminal, its complete/incomplete session. */
  saveProgress(snapshot: WorkoutSnapshot, metrics?: readonly MetricRecord[]): Promise<void>;
  /** Active snapshots are returned interrupted, never automatically advanced. */
  loadSnapshot(): Promise<WorkoutSnapshot | null>;
  clearSnapshot(): Promise<void>;
  saveMetric(metric: MetricRecord): Promise<void>;
  listMetrics(): Promise<MetricRecord[]>;
  deleteMetric(id: string): Promise<void>;
  savePlatformSafetyConfiguration(configuration: PlatformSafetyConfiguration): Promise<void>;
  loadPlatformSafetyConfiguration(): Promise<PlatformSafetyConfiguration | null>;
  clearPlatformSafetyConfiguration(): Promise<void>;
  saveBandConfiguration(configuration: BandConfiguration): Promise<void>;
  loadBandConfiguration(): Promise<BandConfiguration | null>;
  clearBandConfiguration(): Promise<void>;
  exportBackup(now: number): Promise<WorkoutBackup>;
  /** Merge overwrites colliding ids and the current snapshot; replace clears all stores. */
  restoreBackup(backup: unknown, mode?: "merge" | "replace"): Promise<void>;
  close(): void;
}

/** No memory fallback: unavailable, blocked, quota, validation and transaction errors reject. */
export async function openWorkoutStorage(options: {
  name?: string;
  indexedDB?: IDBFactory;
} = {}): Promise<WorkoutStorage> {
  let db: IDBDatabase;
  try {
    const factory = options.indexedDB ?? globalThis.indexedDB;
    if (!factory) throw new Error("IndexedDB is unavailable");
    db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory.open(options.name ?? "workout-local", 1);
      let failed = false;
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains("sessions")) {
          database.createObjectStore("sessions", { keyPath: "id" });
        }
        if (!database.objectStoreNames.contains("snapshot")) database.createObjectStore("snapshot");
        if (!database.objectStoreNames.contains("metrics")) {
          database.createObjectStore("metrics", { keyPath: "id" });
        }
      };
      request.onerror = () => { failed = true; reject(request.error); };
      request.onblocked = () => {
        failed = true;
        reject(new Error("Database upgrade blocked; close other app tabs and retry"));
      };
      request.onsuccess = () => {
        if (failed) request.result.close();
        else resolve(request.result);
      };
    });
  } catch (error) {
    throw new WorkoutStorageError("open", error);
  }
  db.onversionchange = () => db.close();

  async function execute<T>(operation: string, work: () => T | Promise<T>): Promise<T> {
    try { return await work(); }
    catch (error) { throw new WorkoutStorageError(operation, error); }
  }

  // Resolve only on transaction completion, NOT request success (a later write may abort).
  function transaction<T>(
    names: readonly StoreName[],
    mode: IDBTransactionMode,
    work: (store: (name: StoreName) => IDBObjectStore, result: (value: T) => void) => void,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction([...names], mode);
      let value: T;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
      tx.onerror = () => { /* onabort reports the final failure, never partial success. */ };
      try {
        work((name) => tx.objectStore(name), (next) => { value = next; });
      } catch (error) {
        tx.abort();
        reject(error);
      }
    });
  }

  function put(operation: string, name: StoreName, value: () => unknown, key?: IDBValidKey) {
    return execute(operation, () => {
      const record = value();
      return transaction<void>([name], "readwrite", (store) => {
        if (key === undefined) store(name).put(record);
        else store(name).put(record, key);
      });
    });
  }

  function remove(operation: string, name: StoreName, key: string) {
    return execute(operation, () => transaction<void>([name], "readwrite", (store) => {
      store(name).delete(key);
    }));
  }

  function read<T>(
    operation: string, name: StoreName, key: string | null, validate: (value: unknown) => T,
  ) {
    return execute(operation, async () => {
      const value = await transaction<unknown>([name], "readonly", (store, result) => {
        const request = key === null ? store(name).getAll() : store(name).get(key);
        request.onsuccess = () => result(request.result);
      });
      return validate(value);
    });
  }

  return {
    saveSession: (record) => put("saveSession", "sessions", () => validateSessionRecord(record)),
    getSession: (id) => read("getSession", "sessions", id,
      (value) => value === undefined ? null : validateSessionRecord(value)),
    listSessions: () => read("listSessions", "sessions", null,
      (value) => (value as unknown[]).map(validateSessionRecord)),
    deleteSession: (id) => remove("deleteSession", "sessions", id),
    saveSnapshot: (snapshot) => put("saveSnapshot", "snapshot", () => validateSnapshot(snapshot), "current"),
    saveProgress: (snapshot, metrics = []) => execute("saveProgress", () => {
      const state = validateSnapshot(snapshot);
      const measurements = metrics.map(validateMetric);
      const record = state.status === "complete" || state.status === "stopped"
        ? toSessionRecord(state) : null;
      return transaction<void>(STORES, "readwrite", (store) => {
        store("snapshot").put(state, "current");
        if (record) store("sessions").put(record);
        for (const metric of measurements) store("metrics").put(metric);
      });
    }),
    loadSnapshot: () => read("loadSnapshot", "snapshot", "current",
      (value) => value === undefined ? null : restoreSnapshot(value)),
    clearSnapshot: () => remove("clearSnapshot", "snapshot", "current"),
    saveMetric: (metric) => put("saveMetric", "metrics", () => validateMetric(metric)),
    listMetrics: () => read("listMetrics", "metrics", null,
      (value) => (value as unknown[]).map(validateMetric)),
    deleteMetric: (id) => remove("deleteMetric", "metrics", id),
    savePlatformSafetyConfiguration: (configuration) => put(
      "savePlatformSafetyConfiguration", "snapshot",
      () => validatePlatformSafetyConfiguration(configuration), "platformSafetyConfiguration",
    ),
    loadPlatformSafetyConfiguration: () => read(
      "loadPlatformSafetyConfiguration", "snapshot", "platformSafetyConfiguration",
      (value) => value === undefined ? null : validatePlatformSafetyConfiguration(value),
    ),
    clearPlatformSafetyConfiguration: () => remove(
      "clearPlatformSafetyConfiguration", "snapshot", "platformSafetyConfiguration",
    ),
    saveBandConfiguration: configuration => put(
      "saveBandConfiguration", "snapshot", () => validateBandConfiguration(configuration), "bandConfiguration",
    ),
    loadBandConfiguration: () => read(
      "loadBandConfiguration", "snapshot", "bandConfiguration",
      value => value === undefined ? null : validateBandConfiguration(value),
    ),
    clearBandConfiguration: () => remove("clearBandConfiguration", "snapshot", "bandConfiguration"),
    exportBackup: (now) => execute("exportBackup", async () => {
      if (!Number.isSafeInteger(now) || now < 0) throw new TypeError("Invalid export timestamp");
      const backup: WorkoutBackup = {
        format: "workout-backup", version: 3, exportedAt: now,
        sessions: [], snapshot: null, metrics: [], platformSafetyConfiguration: null, bandConfiguration: null,
      };
      await transaction<void>(STORES, "readonly", (store) => {
        const sessions = store("sessions").getAll();
        const snapshot = store("snapshot").get("current");
        const metrics = store("metrics").getAll();
        const platform = store("snapshot").get("platformSafetyConfiguration");
        const band = store("snapshot").get("bandConfiguration");
        sessions.onsuccess = () => { backup.sessions = sessions.result; };
        snapshot.onsuccess = () => { backup.snapshot = snapshot.result ?? null; };
        metrics.onsuccess = () => { backup.metrics = metrics.result; };
        platform.onsuccess = () => { backup.platformSafetyConfiguration = platform.result ?? null; };
        band.onsuccess = () => { backup.bandConfiguration = band.result ?? null; };
      });
      return validateBackup(backup);
    }),
    restoreBackup: (input, mode = "merge") => execute("restoreBackup", () => {
      const parsed = typeof input === "string" ? JSON.parse(input) : input;
      const backup = validateBackup(parsed);
      if (mode !== "merge" && mode !== "replace") throw new TypeError("Invalid restore mode");
      return transaction<void>(STORES, "readwrite", (store) => {
        if (mode === "replace") {
          store("sessions").clear();
          store("metrics").clear();
          store("snapshot").delete("current");
        }
        for (const record of backup.sessions) store("sessions").put(record);
        for (const metric of backup.metrics) store("metrics").put(metric);
        if (backup.snapshot) store("snapshot").put(restoreSnapshot(backup.snapshot), "current");
        else store("snapshot").delete("current");
        if ((parsed as { version: number }).version >= 2) {
          if (backup.platformSafetyConfiguration) {
            store("snapshot").put(backup.platformSafetyConfiguration, "platformSafetyConfiguration");
          } else {
            store("snapshot").delete("platformSafetyConfiguration");
          }
          if ((parsed as { version: number }).version >= 3) {
            if (backup.bandConfiguration) store("snapshot").put(backup.bandConfiguration, "bandConfiguration");
            else store("snapshot").delete("bandConfiguration");
          }
        }
      });
    }),
    close: () => db.close(),
  };
}
