# Validation and known risks

## Checks performed

- Production TypeScript/Vite build succeeded.
- 42 Vitest checks passed for the dated schedule, exact timeline lengths and
  minute lists, timer boundaries, interruption, persistence and backup,
  assessment comparisons, platform configuration and illustration matching.
- 26 Playwright checks passed in desktop Chromium and emulated mobile Chromium:
  preparation, pause, reload, resume, stop, completion from a near-complete
  snapshot, date rollover, backup/restore, offline refresh, speech fallback,
  guided assessment, platform configuration, basic keyboard navigation and
  layout. Browser clocks were simulated.
- Desktop and mobile screenshots of the home page, first exercise, final
  report and platform form were inspected. The illustration author compared
  a contact sheet of all prescribed movements with the written instructions
  and corrected several poses; this is not an independent clinical review.
- `npm audit --omit=dev` reported no production dependency vulnerabilities.
  The development dependency audit reported four moderate transitive
  advisories in the service-worker build toolchain.

## Remaining limitations

- The browser completion test resumes a near-complete snapshot; no continuous
  real-time 30-minute session was observed. Browser timer tests use fake clocks.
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
