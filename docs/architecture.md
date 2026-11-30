# Architecture and delivery plan

## Research constraints

This application uses a static React/TypeScript/Vite client, IndexedDB for local
records, and a service worker for an offline app shell. No account or API is
required. The proposed stack is appropriate for Cloudflare Pages and localhost;
Tailwind is retained as a build dependency, while bespoke CSS supplies the
visual system. Web Speech is optional and instructions remain visible.

Research access was denied in this execution environment. The following
primary references are provided for review, **not represented as verified
research**:

- [CDC: measuring physical activity intensity](https://www.cdc.gov/physical-activity-basics/measuring/index.html)
- [American Heart Association: physical activity and blood pressure](https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/physical-activity-and-blood-pressure)
- [MDN: offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)
- [MDN: reasons for timer delays](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#reasons_for_delays_longer_than_specified)
- [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/)

The app must not presume clearance or blood pressure control. A clinician
should be consulted before starting. The talk test, natural breathing and
stop-symptom warnings take priority over adherence. Platform settings cannot
be verified generically, so vibration is not prescribed.

## Design

The program is immutable version-controlled data indexed by local calendar
date. A session is expanded into a 1,800-second timeline. An independent
timestamp-based state machine tracks preparation, active intervals, pauses,
interruptions and completion; background gaps or restored active sessions
require explicit resumption. IndexedDB stores records and snapshots locally.
The UI presents the day's prescription without exercise, difficulty or
interval selection, and gives pause, stop and mute controls throughout.

### Screens and data

- **Today**: local date, prescribed session, equipment, safety notice,
  completion status and progress. Before the program, a demonstration is
  separate from real history; missed days are never substituted.
- **Workout**: preparation, current interval, visual instructions, remaining
  time, progress and accessible pause/stop/mute. Each interval is a part of
  one fixed timeline; the user cannot choose exercises or work/rest values.
- **History and progress**: local session records and calendar, optional
  measurements, JSON backup/restore and CSV export.

An exercise has an identifier, equipment, position, steps, breathing, common
mistakes, safety, category, resistance guidance and coaching. A dated session
contains a code and a fixed ordered timeline. A record stores the prescribed
date, actual timestamps, status, completed active time and interval progress.
The current state is separately persisted so recovery after a refresh is
explicit. Optional measurement entries include their date and value. Data is
local to the browser profile and can be evicted; backups are essential.

### State transitions

`ready -> preparation -> running -> complete` is the normal path. Preparation
is five seconds outside the 30-minute timeline. Running or preparation can be
paused, stopped, or interrupted; interrupted and paused sessions resume only
with a deliberate user action. A long scheduler gap or restoring a previously
running snapshot never silently credits elapsed time. Stop is incomplete;
only exhausting the confirmed timeline yields complete.

## Acceptance criteria

- Given any scheduled date, when the prescription is generated, then exactly
  30 minutes are scheduled and missed days are never stacked.
- Given an active workout, when the browser is suspended or refreshed, then
  unobserved time is not credited and the workout requires resumption.
- Given a stopped workout, then it is recorded incomplete, not as completed.
- Given a completed workout, then it cannot be started a second time that day.
- Given speech is unavailable, then all instructions and timer cues remain
  visible; audio is never the sole source of instruction.
- Given pain, dizziness, faintness, chest discomfort or unusual breathlessness,
  then the stop control is immediately available and the user is directed to
  seek appropriate medical evaluation.
- Given optional measurements are absent, then the workout is still available
  and no fabricated estimates or assessment results appear.
- Given first load online followed by network loss, then the cached application
  and local data remain available where supported.

## Validation strategy

Unit-test calendar, program duration and interval transitions, interruptions,
pause and restore. Run production build, and browser tests covering desktop,
mobile, offline use, accessibility, persistence and screenshots. Treat
unexecuted checks and unverified research as explicit release blockers.
