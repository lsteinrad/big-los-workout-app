# Local workout engine

Framework-free TypeScript, with no runtime dependencies. Import from `src/engine`.
Timestamps and elapsed durations are safe integer milliseconds. Intervals are
nonempty `{ id: string, seconds: number }[]`; seconds must be positive and
representable as whole milliseconds. Supply a stable, unique `sessionId`.

## Pure state API

```ts
let state = createWorkout([{ id: "work", seconds: 30 }], Date.now(), {
  sessionId: crypto.randomUUID(),
});
state = tick(state, Date.now());
state = pause(state, Date.now());
state = resume(state, Date.now());
state = stop(state, Date.now());
```

- Creation starts a fixed five-second preparation **outside session active time**.
- Call `tick(state, Date.now())` regularly (e.g. every 250 ms). Never compute
  completion from an independent UI countdown. `getProgress(state)` provides
  confirmed workout and current-interval milliseconds. Render countdown seconds
  with `Math.ceil(remainingMs / 1000)`; preparation has its own remaining value.
- A tick gap **greater than** `gapToleranceMs` (default 3000), or a backward clock,
  interrupts without crediting any of that gap. Exactly the tolerance is accepted.
  This deliberately undercounts unobserved work rather than falsely completing.
  Short undetectable wall-clock adjustments are indistinguishable from normal ticks.
- A normal tick can cross preparation/interval boundaries; only the portion
  after preparation counts. Exact interval boundaries select the next interval.
  Completion has index `intervals.length`, and occurs only at the full confirmed
  active duration. `endedAt` is the calculated boundary, not a late callback time.
- `pause` confirms a short delta to now. A suspicious delta interrupts instead.
  `interrupt(state)` is appropriate on visibility/page lifecycle changes and
  credits nothing beyond the previous tick. Both require explicit `resume`.
- Paused/interrupted time never counts. Resume establishes a fresh tick anchor.
  Stopped/complete are terminal. Stop confirms a safe short delta and retains
  incomplete progress; it cannot change an already complete result.
- Snapshots are JSON serializable. Use `restoreSnapshot(parsedJSON)` on reload:
  preparation/running become interrupted at exactly the saved progress.
  Paused/terminal snapshots stay unchanged. No elapsed reload time is credited.
  `validateSnapshot` validates without changing status. All functions reject
  malformed state, return detached copies and never mutate their inputs.
- `toSessionRecord` accepts terminal snapshots only. `activeMs` excludes all
  preparation/paused/interrupted time; `startedAt` is null if stopped before
  preparation finishes. Wall-clock start/end differences are **not** active time.

## IndexedDB API

```ts
const storage = await openWorkoutStorage(); // optional { name, indexedDB }
await storage.saveProgress(state); // checkpoint + terminal archive, atomically
const restored = await storage.loadSnapshot(); // interrupted if previously ticking
const sessions = await storage.listSessions();
const backup = await storage.exportBackup(Date.now());
await storage.restoreBackup(JSON.stringify(backup), "replace");
storage.close();
```

`saveProgress(snapshot, optionalMetrics)` writes the current snapshot and supplied
metrics in one transaction. If complete/stopped, it also upserts a session record.
**Await saving after stop/completion before showing “saved”.** Pure state transitions
do not perform I/O. Checkpoint each tick/transition, serializing awaited saves so
an older checkpoint cannot overwrite a newer one. A crash before a committed
checkpoint can lose that unconfirmed progress, never fabricate completion.

Separate methods: `saveSession/getSession/listSessions/deleteSession`,
`saveSnapshot/loadSnapshot/clearSnapshot`, `saveMetric/listMetrics/deleteMetric`.
Lists are in IndexedDB primary-key order, not chronological order. Deletes are
idempotent and do not cascade. Terminal snapshots remain current until cleared or
replaced. Session ids and metric ids are upsert keys.

`MetricRecord` has `{ id, recordedAt, kind, value, unit?, sessionId? }`, with a finite
numeric value. Metrics are optional user-entered measurements, not inferred stats.
`SessionRecord` retains original intervals, confirmed active duration, total duration,
interval index, status and timestamps.

Backups are versioned JSON-compatible objects validated before any writes.
`restoreBackup(input, "merge")` (default) retains unrelated records but overwrites
colliding ids **and the current snapshot**, including clearing it when backup
snapshot is null. `"replace"` replaces workout records and snapshot atomically.
A running/preparation imported snapshot becomes interrupted. Duplicate ids,
unsupported versions, malformed metrics and inconsistent progress are rejected.
`validateBackup` is available for preview/validation without touching storage.
Export uses one consistent readonly transaction. Backups are unencrypted; save
them somewhere the user controls.

## User-reported vibration platform configuration

The optional `PlatformSafetyConfiguration` records the manufacturer, model, actual
user weight, device rated capacity and their shared `weightUnit` (`"kg"` or `"lb"`),
an identifiable `manualSource`, free-text `manufacturerLimits` copied from that
manual (including units, or noting when unspecified), and boolean `manualReviewed`
and `clinicianClearance` attestations. Positive finite weights and nonblank text
are required. These are user reports, not independently verified facts. No limits
are inferred or prescribed, and the platform remains unavailable regardless of
the values or attestations. Revisit the information when the user or device changes.

Use `savePlatformSafetyConfiguration(configuration)`,
`loadPlatformSafetyConfiguration()` (returns a configuration or null), and
`clearPlatformSafetyConfiguration()`. They do not alter workout records or the
current workout snapshot. The configuration is local IndexedDB data; do not send
it to a server. Version 2 backups include it and are unencrypted, including the
weight and attestations. A v2 restore replaces or clears the configuration even in
merge mode. Version 1 backups have no configuration; importing them in either mode
leaves the existing configuration untouched. `validateBackup` normalizes v1 to v2
with a null configuration for preview; restore the original v1 input to preserve
the distinction. The restore transaction includes all affected data.

For app integration, import the named component and type:

```tsx
import { PlatformSafetyConfiguration } from "./components/PlatformSafetyConfiguration";
// After opening storage and awaiting loadPlatformSafetyConfiguration():
<PlatformSafetyConfiguration
  initialConfiguration={configuration}
  onSave={(value) => storage.savePlatformSafetyConfiguration(value)}
/>
```

The component accepts `initialConfiguration: PlatformSafetyConfiguration | null`
and `onSave: (configuration: PlatformSafetyConfiguration) => Promise<void>`.
Mount it after loading; initial values are read only at mount (remount to reload).
The host must keep the callback local, handle load errors, and never enable the
platform based on these fields. The form clears both weight inputs when changing
units rather than converting or silently relabeling them.

Every asynchronous storage failure rejects with `WorkoutStorageError` containing
`operation` and original `cause`: unavailable/blocked IndexedDB, quota, closed
connections, corruption/validation or aborted transactions. Success means the
transaction completed, not merely that a request succeeded. No in-memory fallback,
swallowed failure, network access or automatic resume. Surface errors to users and
offer retry/export where possible. Another tab's schema upgrade closes this
connection; reopen explicitly. Browser/site-data eviction remains possible: request
persistent browser storage from the app and provide user-controlled backups.
