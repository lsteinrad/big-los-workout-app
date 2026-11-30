# Implementation report

- The dated program and exercise library are version-controlled TypeScript in
  `src/program`. Standard and recovery timelines expand into fixed intervals.
- `src/engine` implements timestamp-confirmed progression and IndexedDB
  checkpoints, terminal records and JSON backup. A long gap, hidden page or
  reload requires explicit resumption; elapsed time that cannot be confirmed
  is not credited.
- The React interface includes the current prescription, demonstration,
  safety controls, optional speech, illustrated exercise instructions,
  progress, optional numeric measurements and data export/restore.
- The static build contains a generated service worker and install manifest.
  Windows launch and Cloudflare Pages instructions are in the README.

## Incomplete or unverified

- Research source access was denied. The linked candidate sources, exercise
  content, illustrations and health precautions require independent review.
- The platform is always unavailable. A one-time platform configuration and
  verified manufacturer-specific limit checking have not been implemented.
- The comparison display relies on manually entered measurements with matching
  notes. It is not a full guided assessment or clinical report.
- Real-phone installation, offline speech, device suspension and accessibility
  have not been established by a browser build alone.
