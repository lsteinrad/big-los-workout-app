# Implementation report

- The dated program and exercise library are version-controlled TypeScript in
  `src/program`. Standard and recovery timelines expand into fixed intervals.
- `src/engine` implements timestamp-confirmed progression and IndexedDB
  checkpoints, terminal records and JSON backup. A long gap, hidden page or
  reload requires explicit resumption; elapsed time that cannot be confirmed
  is not credited.
- The React interface includes the current prescription, demonstration,
  safety controls, optional speech, illustrated exercise instructions,
  progress, optional numeric measurements and data export/restore. Guided
  baseline/reassessment prompts use existing intervals; the final report
  compares self-reported values only when the relevant notes match.
- Optional manufacturer, model, capacity, manual details and user attestations
  are stored locally and included in version 2 or later JSON backups. They never
  enable the vibration platform.
- The static build contains a generated service worker and install manifest.
  Windows launch and Cloudflare Pages instructions are in the README.

## Incomplete or unverified

- Some sources could not be accessed or did not support specific equipment
  safety details. Exercise content and illustrations require clinical and
  exercise-professional review.
- The platform is always unavailable. The app cannot independently verify
  manufacturer-specific limits, a device's condition or medical clearance.
- The guided report uses manually entered measurements and matching notes; it
  cannot verify form, resistance, effort or clinical significance.
- Real-phone installation, offline speech, device suspension and accessibility
  have not been established by a browser build alone.
