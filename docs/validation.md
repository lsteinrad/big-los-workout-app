# Validation and known risks

## Checks performed

- Production TypeScript/Vite build succeeded.
- 32 Vitest checks passed for the dated schedule, exact timeline lengths and
  minute lists, timer boundaries, interruption, persistence and backup.
- 22 Playwright checks passed in desktop Chromium and emulated mobile Chromium:
  preparation, pause, reload, resume, stop, completion from a near-complete
  snapshot, date rollover, backup/restore, offline refresh, speech fallback,
  basic keyboard navigation and layout. Browser clocks were simulated.
- Desktop and mobile screenshots of the home page and first exercise were
  inspected. An unreadable exercise caption was corrected and the checks
  rerun. This is not a review of every illustration.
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

- Research URLs have not been independently checked: web access was denied.
- Vibration-platform limits cannot be established from the information
  supplied. The platform must remain unavailable.
- Browser speech voices, installation, storage eviction, background behavior
  and offline support vary by browser and device. Physical-device testing is
  required before relying on them.
- Consult a clinician before beginning; this software does not establish
  medical clearance or treat any condition.
