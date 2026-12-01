import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PlatformSafetyConfiguration } from "../src/components/PlatformSafetyConfiguration";
import {
  createWorkout, getProgress, interrupt, openWorkoutStorage, pause, restoreSnapshot,
  resume, stop, tick, toSessionRecord, validateBackup, validateSnapshot,
  validateBandConfiguration, validatePlatformSafetyConfiguration, WorkoutStorageError,
} from "../src/engine";

const intervals = [{ id: "first", seconds: 2 }, { id: "second", seconds: 3 }];
const create = (sessionId = "session") => createWorkout(intervals, 0, { sessionId });
const running = () => tick(tick(create(), 2_500), 5_000);
const finished = () => tick(tick(running(), 7_000), 10_000);
const json = <T>(value: T): T => JSON.parse(JSON.stringify(value));
const platform = {
  manufacturer: "Example", model: "Model A", userWeight: 80, ratedCapacity: 100,
  weightUnit: "kg" as const, manualSource: "Model A manual, edition 1",
  manufacturerLimits: "User-transcribed device limits", manualReviewed: true,
  clinicianClearance: false,
};

describe("platform configuration presentation", () => {
  it("always reports unavailable, including for affirmative user attestations", () => {
    for (const initialConfiguration of [null, { ...platform, clinicianClearance: true }]) {
      const markup = renderToStaticMarkup(createElement(PlatformSafetyConfiguration, {
        initialConfiguration, onSave: async () => {},
      }));
      expect(markup).toContain("Platform unavailable");
      expect(markup).toContain("not been independently verified");
      expect(markup).toContain("does not enable the platform");
    }
  });
});

describe("confirmed timestamp workout engine", () => {
  it("keeps preparation outside active time and crosses preparation with an exact remainder", () => {
    let state = tick(create(), 3_000);
    expect(getProgress(state)).toMatchObject({ activeMs: 0, preparationRemainingMs: 2_000 });
    state = tick(state, 6_000);
    expect(state).toMatchObject({
      status: "running", activeMs: 1_000, startedAt: 5_000, preparationRemainingMs: 0,
    });
    expect(getProgress(state)).toMatchObject({
      intervalElapsedMs: 1_000, intervalRemainingMs: 1_000, remainingMs: 4_000,
    });
  });

  it("handles exact preparation, interval and completion boundaries", () => {
    const first = running();
    expect(first).toMatchObject({ status: "running", activeMs: 0, startedAt: 5_000 });
    const second = tick(first, 7_000);
    expect(second).toMatchObject({ status: "running", intervalIndex: 1, activeMs: 2_000 });
    expect(getProgress(second)).toMatchObject({ intervalElapsedMs: 0, intervalRemainingMs: 3_000 });
    const complete = tick(second, 10_000);
    expect(complete).toMatchObject({
      status: "complete", activeMs: 5_000, intervalIndex: 2, endedAt: 10_000, lastTickAt: null,
    });
    expect(getProgress(complete)).toMatchObject({ interval: null, remainingMs: 0 });
    expect(resume(complete, 99_000)).toEqual(complete);
    expect(stop(complete, 99_000)).toEqual(complete);
  });

  it("records the real completion boundary on a short overshooting tick", () => {
    const state = tick(tick(running(), 8_000), 10_500);
    expect(state).toMatchObject({ status: "complete", activeMs: 5_000, endedAt: 10_000 });
  });

  it("does not falsely complete after suspension, and resumes only intentionally", () => {
    const before = tick(running(), 7_000);
    const state = tick(before, 90_000);
    expect(state).toMatchObject({
      status: "interrupted", interruptionReason: "tick-gap", activeMs: 2_000,
      intervalIndex: 1, resumePhase: "running",
    });
    expect(tick(state, 100_000)).toEqual(state);
    expect(tick(resume(state, 100_000), 103_000).status).toBe("complete");
    expect(before.status).toBe("running");
  });

  it("treats a gap just above tolerance and reversed clocks as unconfirmed", () => {
    expect(tick(running(), 8_000).activeMs).toBe(3_000);
    expect(tick(running(), 8_001)).toMatchObject({
      status: "interrupted", activeMs: 0, interruptionReason: "tick-gap",
    });
    expect(tick(running(), 4_999)).toMatchObject({
      status: "interrupted", activeMs: 0, interruptionReason: "clock-reversed",
    });
    expect(tick(running(), 5_000)).toEqual(running());
    const custom = createWorkout(intervals, 0, { sessionId: "custom", gapToleranceMs: 500 });
    expect(tick(custom, 501).status).toBe("interrupted");
  });

  it("interrupts during preparation without counting inactivity or skipping countdown", () => {
    const state = tick(tick(create(), 1_000), 20_000);
    expect(state).toMatchObject({
      status: "interrupted", preparationRemainingMs: 4_000, activeMs: 0,
      startedAt: null, resumePhase: "preparation",
    });
    const resumed = resume(state, 30_000);
    expect(tick(tick(resumed, 32_000), 34_000)).toMatchObject({
      status: "running", startedAt: 34_000, activeMs: 0,
    });
  });

  it.each(["preparation", "running"] as const)("restores %s as interrupted with unchanged confirmed progress", (phase) => {
    const saved = phase === "preparation" ? tick(create(), 1_200) : tick(running(), 7_200);
    const restored = restoreSnapshot(json(saved));
    expect(restored).toMatchObject({
      status: "interrupted", interruptionReason: "reload", resumePhase: phase,
      activeMs: saved.activeMs, intervalIndex: saved.intervalIndex,
      preparationRemainingMs: saved.preparationRemainingMs,
    });
    expect(restored.lastTickAt).toBeNull();
    expect(tick(restored, 1_000_000)).toEqual(restored);
    expect(validateSnapshot(restored)).toEqual(restored);
  });

  it("excludes paused time and preserves preparation pauses", () => {
    const preparation = pause(create(), 1_000);
    expect(preparation).toMatchObject({
      status: "paused", preparationRemainingMs: 4_000, resumePhase: "preparation",
    });
    expect(tick(preparation, 30_000)).toEqual(preparation);
    expect(tick(resume(preparation, 30_000), 32_000).preparationRemainingMs).toBe(2_000);
    const paused = pause(running(), 6_250);
    expect(paused.activeMs).toBe(1_250);
    expect(restoreSnapshot(json(paused))).toEqual(paused);
    const state = tick(resume(paused, 100_000), 101_000);
    expect(state).toMatchObject({ status: "running", activeMs: 2_250, intervalIndex: 1 });
    expect(pause(running(), 60_000).status).toBe("interrupted");
  });

  it("manual interruption credits no extra time and stop archives incomplete progress", () => {
    const state = interrupt(tick(running(), 6_000));
    expect(state).toMatchObject({ status: "interrupted", activeMs: 1_000 });
    const stopped = stop(state, 100_000);
    expect(toSessionRecord(stopped)).toMatchObject({
      id: "session", status: "stopped", activeMs: 1_000, totalMs: 5_000, endedAt: 100_000,
    });
    expect(restoreSnapshot(json(stopped))).toEqual(stopped);
    expect(resume(stopped, 110_000)).toEqual(stopped);
    expect(stop(stopped, 110_000)).toEqual(stopped);
    expect(stop(running(), 6_000).activeMs).toBe(1_000);
    expect(stop(running(), 100_000).activeMs).toBe(0);
    expect(toSessionRecord(stop(create(), 1_000))).toMatchObject({
      activeMs: 0, startedAt: null, status: "stopped",
    });
    expect(restoreSnapshot(json(finished()))).toEqual(finished());
    expect(() => toSessionRecord(running())).toThrow();
  });

  it("supports millisecond precision and crossing several short intervals", () => {
    let state = createWorkout(
      [{ id: "a", seconds: 0.1 }, { id: "b", seconds: 0.2 }, { id: "c", seconds: 1 }],
      0, { sessionId: "short" },
    );
    state = tick(tick(state, 3_000), 5_301);
    expect(state).toMatchObject({ intervalIndex: 2, activeMs: 301 });
    expect(getProgress(state).intervalElapsedMs).toBe(1);
  });

  it("does not mutate inputs or expose interval aliases", () => {
    const input = [{ id: "a", seconds: 2 }];
    const original = createWorkout(input, 0, { sessionId: "pure" });
    const before = json(original);
    input[0].seconds = 100;
    const after = tick(original, 1_000);
    after.intervals[0].seconds = 50;
    expect(original).toEqual(before);
  });

  it("rejects malformed or contradictory snapshots and interval inputs", () => {
    for (const seconds of [0, -1, NaN, Infinity, 0.0001, Number.MAX_SAFE_INTEGER]) {
      expect(() => createWorkout([{ id: "bad", seconds }], 0, { sessionId: "bad" })).toThrow();
    }
    expect(() => createWorkout([], 0, { sessionId: "bad" })).toThrow();
    for (const patch of [
      { version: 2 }, { activeMs: -1 }, { intervalIndex: 1 }, { lastTickAt: null },
      { preparationRemainingMs: 0 }, { gapToleranceMs: 0 }, { endedAt: 12 },
      { status: "complete" }, { resumePhase: "running" }, { sessionId: "" },
      { startedAt: undefined }, { activeMs: 5_001 },
    ]) {
      expect(() => validateSnapshot({ ...create(), ...patch })).toThrow();
    }
    expect(() => tick(create(), NaN)).toThrow();
    expect(() => restoreSnapshot("{broken json")).toThrow();
  });
});

/**
 * Minimal asynchronous transactional IndexedDB test double, not a polyfill.
 * Copies commit only on completion, allowing late-abort and persistence tests
 * without adding a runtime or test dependency.
 */
function memoryIndexedDB() {
  type Rows = Map<string, unknown>;
  const data = new Map<string, Rows>();
  const controls = { abortCommit: false, failRequest: false, blocked: false, openError: false };
  let closedLateConnection = false;
  const factory = {
    open() {
      const request: any = {};
      let closed = false;
      const connection = {
        objectStoreNames: { contains: (name: string) => data.has(name) },
        createObjectStore(name: string) { data.set(name, new Map()); },
        close() { closed = true; closedLateConnection = true; },
        onversionchange: null,
        transaction(names: string[], mode: string) {
          if (closed) throw new DOMException("Connection closed", "InvalidStateError");
          const working = new Map(names.map((name) => [name, new Map(data.get(name))]));
          const operations: (() => void)[] = [];
          let aborted = false;
          const tx: any = {
            error: null,
            abort() {
              if (aborted) return;
              aborted = true;
              queueMicrotask(() => tx.onabort?.());
            },
            objectStore(name: string) {
              const rows = working.get(name)!;
              function enqueue(action: () => unknown) {
                const req: any = {};
                operations.push(() => {
                  if (controls.failRequest) {
                    controls.failRequest = false;
                    throw new DOMException("Storage quota exhausted", "QuotaExceededError");
                  }
                  req.result = action();
                  req.onsuccess?.();
                });
                return req;
              }
              return {
                put: (value: any, key?: string) => enqueue(() => {
                  rows.set(key ?? value.id, structuredClone(value));
                  return key ?? value.id;
                }),
                get: (key: string) => enqueue(() => structuredClone(rows.get(key))),
                getAll: () => enqueue(() => structuredClone([...rows.values()])),
                delete: (key: string) => enqueue(() => { rows.delete(key); }),
                clear: () => enqueue(() => rows.clear()),
              };
            },
          };
          queueMicrotask(() => {
            if (aborted) return;
            try {
              for (const operation of operations) operation();
              if (controls.abortCommit) {
                controls.abortCommit = false;
                throw new DOMException("Commit aborted", "AbortError");
              }
              if (mode === "readwrite") {
                for (const [name, rows] of working) data.set(name, rows);
              }
              tx.oncomplete?.();
            } catch (error) {
              tx.error = error;
              tx.onerror?.();
              tx.abort();
            }
          });
          return tx;
        },
      };
      queueMicrotask(() => {
        if (controls.openError) {
          request.error = new DOMException("Storage denied", "SecurityError");
          request.onerror?.();
          return;
        }
        request.result = connection;
        if (controls.blocked) request.onblocked?.();
        if (data.size === 0) request.onupgradeneeded?.();
        request.onsuccess?.();
      });
      return request;
    },
  };
  return {
    factory: factory as unknown as IDBFactory, controls, data,
    lateClosed: () => closedLateConnection,
  };
}

describe("explicit local IndexedDB storage contract", () => {
  it("atomically persists stopped progress, current snapshot and optional metrics across reopen", async () => {
    const memory = memoryIndexedDB();
    const storage = await openWorkoutStorage({ indexedDB: memory.factory });
    const stopped = stop(running(), 6_000);
    await storage.saveProgress(stopped, [{
      id: "weight", recordedAt: 7_000, kind: "weight", value: 80.5, unit: "kg", sessionId: "session",
    }]);
    storage.close();
    const reopened = await openWorkoutStorage({ indexedDB: memory.factory });
    expect(await reopened.loadSnapshot()).toEqual(stopped);
    expect(await reopened.getSession("session")).toEqual(toSessionRecord(stopped));
    expect(await reopened.listSessions()).toHaveLength(1);
    expect(await reopened.listMetrics()).toMatchObject([{ value: 80.5 }]);
    expect(await reopened.getSession("missing")).toBeNull();
    await reopened.deleteSession("session");
    await reopened.deleteMetric("weight");
    await reopened.clearSnapshot();
    expect(await reopened.listSessions()).toEqual([]);
    expect(await reopened.listMetrics()).toEqual([]);
    expect(await reopened.loadSnapshot()).toBeNull();
    reopened.close();
  });

  it("loads running/preparation snapshots as interrupted and upserts complete sessions", async () => {
    const storage = await openWorkoutStorage({ indexedDB: memoryIndexedDB().factory });
    for (const state of [create(), tick(running(), 7_200)]) {
      await storage.saveSnapshot(state);
      expect(await storage.loadSnapshot()).toEqual(restoreSnapshot(state));
    }
    await storage.saveProgress(finished());
    await storage.saveProgress(finished());
    expect(await storage.listSessions()).toEqual([toSessionRecord(finished())]);
    expect(await storage.loadSnapshot()).toEqual(finished());
    storage.close();
  });

  it("round-trips JSON backups, explicitly merging or replacing records", async () => {
    const storage = await openWorkoutStorage({ indexedDB: memoryIndexedDB().factory });
    await storage.saveProgress(finished());
    await storage.saveMetric({ id: "m", kind: "weight", value: 80, recordedAt: 10_000 });
    await storage.saveSnapshot(running());
    const backup = await storage.exportBackup(20_000);
    expect(validateBackup(JSON.stringify(backup))).toEqual(backup);
    await storage.saveSession(toSessionRecord(stop(create("other"), 0)));
    await storage.saveMetric({ id: "m", kind: "weight", value: 90, recordedAt: 30_000 });
    await storage.restoreBackup(JSON.stringify(backup));
    expect(await storage.listSessions()).toHaveLength(2);
    expect(await storage.listMetrics()).toMatchObject([{ value: 80 }]);
    expect(await storage.loadSnapshot()).toEqual(restoreSnapshot(running()));
    await storage.restoreBackup(backup, "replace");
    expect(await storage.listSessions()).toHaveLength(1);
    await storage.restoreBackup({ ...backup, snapshot: null });
    expect(await storage.loadSnapshot()).toBeNull();
    storage.close();
  });

  it("rejects invalid backups before any destructive writes", async () => {
    const storage = await openWorkoutStorage({ indexedDB: memoryIndexedDB().factory });
    await storage.saveProgress(finished());
    const backup = await storage.exportBackup(20_000);
    for (const invalid of [
      "{bad", { ...backup, version: 4 }, { ...backup, sessions: [...backup.sessions, ...backup.sessions] },
      { ...backup, snapshot: { ...running(), activeMs: 20_000 } },
      { ...backup, sessions: [{ ...backup.sessions[0], totalMs: 1 }] },
      { ...backup, metrics: [{ id: "bad", value: NaN }] },
    ]) {
      await expect(storage.restoreBackup(invalid, "replace")).rejects.toMatchObject({
        name: "WorkoutStorageError", operation: "restoreBackup",
      });
      expect(await storage.exportBackup(20_000)).toEqual(backup);
    }
    storage.close();
  });

      it("persists only validated user-reported platform configuration independently of workouts", async () => {
        const memory = memoryIndexedDB();
        const storage = await openWorkoutStorage({ indexedDB: memory.factory });
        await storage.saveProgress(finished());
        await storage.savePlatformSafetyConfiguration(platform);
        storage.close();
        const reopened = await openWorkoutStorage({ indexedDB: memory.factory });
        expect(await reopened.loadPlatformSafetyConfiguration()).toEqual(platform);
        expect(await reopened.getSession("session")).toEqual(toSessionRecord(finished()));
        expect(await reopened.loadSnapshot()).toEqual(finished());
        for (const patch of [
          { manufacturer: " " }, { model: "" }, { manualSource: "" }, { manufacturerLimits: "" },
          { userWeight: 0 }, { userWeight: Infinity }, { ratedCapacity: -1 }, { ratedCapacity: NaN },
          { weightUnit: "stone" }, { manualReviewed: "yes" }, { clinicianClearance: null },
        ]) {
          expect(() => validatePlatformSafetyConfiguration({ ...platform, ...patch })).toThrow();
          await expect(reopened.savePlatformSafetyConfiguration({ ...platform, ...patch } as typeof platform))
            .rejects.toMatchObject({ operation: "savePlatformSafetyConfiguration" });
          expect(await reopened.loadPlatformSafetyConfiguration()).toEqual(platform);
        }
        await reopened.clearPlatformSafetyConfiguration();
        expect(await reopened.loadPlatformSafetyConfiguration()).toBeNull();
        expect(await reopened.loadSnapshot()).toEqual(finished());
        reopened.close();
      });

      it("round-trips configuration and retains it for legacy v1 imports", async () => {
        const storage = await openWorkoutStorage({ indexedDB: memoryIndexedDB().factory });
        await storage.saveProgress(finished());
        await storage.savePlatformSafetyConfiguration(platform);
        const backup = await storage.exportBackup(20_000);
        expect(backup.version).toBe(3);
        expect(validateBackup(JSON.stringify(backup)).platformSafetyConfiguration).toEqual(platform);
        await storage.clearPlatformSafetyConfiguration();
        await storage.restoreBackup(JSON.stringify(backup), "replace");
        expect(await storage.loadPlatformSafetyConfiguration()).toEqual(platform);
        const { platformSafetyConfiguration: _ignored, ...rest } = backup;
        const legacy = { ...rest, version: 1 };
        expect(validateBackup(legacy).platformSafetyConfiguration).toBeNull();
        await storage.restoreBackup(JSON.stringify(legacy), "merge");
        expect(await storage.loadPlatformSafetyConfiguration()).toEqual(platform);
        await storage.restoreBackup(legacy, "replace");
        expect(await storage.loadPlatformSafetyConfiguration()).toEqual(platform);
        await storage.restoreBackup({ ...backup, platformSafetyConfiguration: null }, "merge");
        expect(await storage.loadPlatformSafetyConfiguration()).toBeNull();
        storage.close();
      });

      it("persists verified band colors and preserves them when restoring older backups", async () => {
        const storage = await openWorkoutStorage({ indexedDB: memoryIndexedDB().factory });
        const bands = { manufacturer: "Example", longBand: "yellow" as const, loopBand: null };
        await storage.saveBandConfiguration(bands);
        const backup = await storage.exportBackup(20_000);
        expect(backup.bandConfiguration).toEqual(bands);
        expect(validateBackup(JSON.stringify(backup)).bandConfiguration).toEqual(bands);
        for (const invalid of [
          { ...bands, manufacturer: '' }, { ...bands, longBand: 'purple' },
          { ...bands, longBand: null }, { ...bands, loopBand: undefined },
        ]) expect(() => validateBandConfiguration(invalid)).toThrow();
        await expect(storage.restoreBackup({ ...backup, bandConfiguration: undefined })).rejects.toMatchObject({ operation: 'restoreBackup' });
        await storage.clearBandConfiguration();
        await storage.restoreBackup(backup);
        expect(await storage.loadBandConfiguration()).toEqual(bands);
        const { bandConfiguration: _ignored, ...legacy } = backup;
        await storage.restoreBackup({ ...legacy, version: 2 });
        expect(await storage.loadBandConfiguration()).toEqual(bands);
        await storage.restoreBackup({ ...backup, bandConfiguration: null });
        expect(await storage.loadBandConfiguration()).toBeNull();
        storage.close();
      });

      it("rejects malformed configuration and rolls back a failed restore atomically", async () => {
        const memory = memoryIndexedDB();
        const storage = await openWorkoutStorage({ indexedDB: memory.factory });
        await storage.saveProgress(finished());
        await storage.savePlatformSafetyConfiguration(platform);
        const before = await storage.exportBackup(20_000);
        for (const invalid of [
          { ...before, platformSafetyConfiguration: undefined },
          { ...before, platformSafetyConfiguration: { ...platform, ratedCapacity: 0 } },
        ]) {
          await expect(storage.restoreBackup(invalid, "replace")).rejects.toMatchObject({ operation: "restoreBackup" });
          expect(await storage.exportBackup(20_000)).toEqual(before);
        }
        memory.controls.abortCommit = true;
        await expect(storage.restoreBackup({
          ...before, sessions: [], snapshot: null,
          platformSafetyConfiguration: { ...platform, model: "Other" },
        }, "replace")).rejects.toMatchObject({ operation: "restoreBackup" });
        expect(await storage.exportBackup(20_000)).toEqual(before);
        storage.close();
      });
  it("never acknowledges request success as commit success and rolls back a failed save/restore", async () => {
    const memory = memoryIndexedDB();
    const storage = await openWorkoutStorage({ indexedDB: memory.factory });
    await storage.saveSnapshot(running());
    const before = await storage.exportBackup(20_000);
    memory.controls.abortCommit = true;
    await expect(storage.saveProgress(finished(), [{
      id: "m", kind: "weight", recordedAt: 1, value: 80,
    }])).rejects.toMatchObject({ operation: "saveProgress", cause: { name: "AbortError" } });
    expect(await storage.exportBackup(20_000)).toEqual(before);
    memory.controls.failRequest = true;
    await expect(storage.saveProgress(finished())).rejects.toMatchObject({
      operation: "saveProgress", cause: { name: "QuotaExceededError" },
    });
    expect(await storage.exportBackup(20_000)).toEqual(before);
    const incoming = {
      ...before, sessions: [toSessionRecord(finished())], snapshot: finished(),
    };
    memory.controls.abortCommit = true;
    await expect(storage.restoreBackup(incoming, "replace")).rejects.toBeInstanceOf(WorkoutStorageError);
    expect(await storage.exportBackup(20_000)).toEqual(before);
    storage.close();
  });

  it("reports closed connections, invalid writes, corrupt reads, denied and blocked opens", async () => {
    const memory = memoryIndexedDB();
    const storage = await openWorkoutStorage({ indexedDB: memory.factory });
    await expect(storage.saveSnapshot({ ...create(), activeMs: -1 })).rejects.toMatchObject({
      operation: "saveSnapshot", cause: { name: "TypeError" },
    });
    memory.data.get("snapshot")!.set("current", { broken: true });
    await expect(storage.loadSnapshot()).rejects.toMatchObject({ operation: "loadSnapshot" });
    storage.close();
    await expect(storage.listSessions()).rejects.toMatchObject({
      operation: "listSessions", cause: { name: "InvalidStateError" },
    });
    memory.controls.openError = true;
    await expect(openWorkoutStorage({ indexedDB: memory.factory })).rejects.toMatchObject({
      operation: "open", cause: { name: "SecurityError" },
    });
    const blocked = memoryIndexedDB();
    blocked.controls.blocked = true;
    await expect(openWorkoutStorage({ indexedDB: blocked.factory })).rejects.toMatchObject({
      operation: "open", message: expect.stringContaining("blocked"),
    });
    expect(blocked.lateClosed()).toBe(true);
  });

  it("reports unavailable IndexedDB instead of silently falling back to memory", async () => {
    vi.stubGlobal("indexedDB", undefined);
    try {
      await expect(openWorkoutStorage()).rejects.toMatchObject({
        operation: "open", message: expect.stringContaining("unavailable"),
      });
    } finally { vi.unstubAllGlobals(); }
  });
});
