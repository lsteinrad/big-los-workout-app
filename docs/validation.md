# Validation and known risks

## Workout feedback redesign

- The revised program, rep cues, local weight entry, selected band guidance,
  pause/resume and old-snapshot compatibility were checked in automated unit
  and desktop/mobile-emulated Chromium tests. A 360-by-640 CSS-pixel viewport
  was checked at every interval of each workout type, including recovery.
- The new two-pose animations and reduced-motion behavior were checked in
  Chromium; screenshots of the workout were inspected. The illustrations are
  schematic, and some are static. Neither the revised movements nor the
  animations have been assessed by an exercise professional or clinician.
- The latest browser tests use simulated time. The prior 30-minute real-time
  demonstration below predates this redesign; it was not rerun for this version.
  No physical phone, live voice quality, or personalized heart-rate zone was
  validated.

## Checks performed

- Production TypeScript/Vite build succeeded.
- 43 Vitest checks passed for the dated schedule, exact timeline lengths and
  minute lists, timer boundaries, interruption, persistence and backup,
  assessment comparisons, platform configuration and illustration matching.
- 28 Playwright checks passed in desktop Chromium and emulated mobile Chromium:
  preparation, pause, reload, resume, stop, completion from a near-complete
  snapshot, date rollover, backup/restore, offline refresh, speech fallback,
  guided assessment, platform configuration, basic keyboard navigation and
  layout and the corrected sit-to-stand illustration. Browser clocks were
  simulated; two opt-in real-time cases were skipped.
- Desktop and mobile screenshots of the home page, first exercise, final
  report, platform form and sit-to-stand were inspected. An independent
  nonclinical reviewer compared all 25 exercise illustrations against their
  written instructions; the sit-to-stand was corrected to show both seated and
  standing phases. These are schematic drawings, not clinical clearance.
- An independent code review examined safety-critical behavior; it was not a
  clinical or physical-device assessment.
- An unattended, real-clock desktop Chromium demonstration reached its
  completion screen after 1,805,957 ms including the five-second preparation.
  All 45 scheduled intervals were observed in 1,805 samples; the last active
  sample was at 1,799 seconds. No person exercised. The workout assertions
  reached the logged result, but the Playwright invocation exited with an
  error during teardown because its trace file was missing. A concurrent
  Playwright invocation may have cleared the shared output directory; this
  cause was not confirmed. After isolating the real-time output directory, a
  second unattended desktop Chromium demonstration passed cleanly: 1,805,590
  ms including preparation, 45 intervals observed in 1,805 samples, and a
  last active sample at 1,799 seconds. No person exercised.
- `npm audit --omit=dev` reported no production dependency vulnerabilities.
  The development dependency audit reported four moderate transitive
  advisories in the service-worker build toolchain.

## Remaining limitations

- The more active supported standing movements and their schematic
  illustrations have not been assessed by an exercise professional or
  clinician. They retain seated safety alternatives; they are not medical
  clearance or an individualized intensity prescription.
- The calendar reminder export and previews were tested in desktop and
  emulated mobile Chromium. Importing the calendar file and receiving an
  alert were not tested on a physical phone or calendar app. An imported
  alert depends on the calendar app retaining the alarm and being allowed to
  notify; it is not a background notification scheduled by the web app.
- The regular browser completion test resumes a near-complete snapshot and
  uses a simulated clock. The real-time check covers a demonstration in
  desktop Chromium only.
- No physical-phone, iOS/Safari, screen-reader, manual installation or full
  WCAG conformance test was performed. One earlier mobile test load appeared
  blank once and passed on rerun; its cause was not established.
- Exercise illustrations and the workout program have not been independently
  verified by an exercise professional or clinician.

- Selected primary sources were read; others returned errors or did not
  address the specific safety claims. See [research notes](research.md).
- Vibration-platform limits cannot be established from the information
  supplied. The platform must remain unavailable.
- Browser speech voices, installation, storage eviction, background behavior
  and offline support vary by browser and device. Physical-device testing is
  required before relying on them.
- Consult a clinician before beginning; this software does not establish
  medical clearance or treat any condition.
