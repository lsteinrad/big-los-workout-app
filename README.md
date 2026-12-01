# Big Lo's Workout

**No decisions. Just show up.** A local-first, 30-minute chair-based workout
program scheduled from December 1, 2026 through January 1, 2027. The first
30 days are the challenge, followed by recovery and a final assessment day.
Dates use the device's local calendar; missed sessions are not moved or stacked.

## Safety first

Consult a clinician before beginning, particularly with a history of high blood
pressure. This app does not establish medical clearance. Exercise moderately
enough to speak in complete sentences, breathe naturally, and never rush or
hold your breath. Stop for chest pain, dizziness, faintness, or unusual
shortness of breath and seek appropriate medical evaluation. If you suspect a
heart attack, call local emergency services immediately (911 in the US). Use a stable,
weight-rated chair without wheels, inspect bands, and move slowly between
positions. The vibration platform is not prescribed: no device-specific
limits or medical clearance have been verified.

The lower-body and cardio circuits include supported partial squats, standing
knee raises and other low-impact standing movements. Keep a stable chair or
counter within reach; use the stated seated alternatives if standing is unsafe.
The effort should remain conversational, not maximal. Consult a clinician
before beginning, especially given a history of high blood pressure.

## Windows setup

Install [Node.js](https://nodejs.org/) 24 LTS and double-click `launch.bat`.
It installs dependencies if necessary, opens the browser and starts the local
server. Keep the command window open; close it to stop the server. Or run
`npm install` and `npm run dev`, then open `http://127.0.0.1:5173`.

To check the production build: `npm test` and `npm run build`. To preview it:
`npm run preview`. `npm run test:e2e` runs Playwright tests when browser
dependencies are available. An unattended real-time browser check takes over
30 minutes and can be run in PowerShell with
`$env:RUN_REALTIME_WORKOUT='1'; npm run test:e2e -- --project=desktop-chromium --workers=1 realtime.spec.ts`.
Do not run another Playwright invocation at the same time: they use the same
preview server port.

For Cloudflare Pages, connect this repository and use `npm run build` as the
build command and `dist` as the output directory. No Cloudflare credentials
or paid service are required by the app. A secure HTTPS origin is needed for
service workers on a deployed site. Installability and offline behavior vary
by browser. Open the deployed app online first and allow it to cache before
going offline. On supported browsers, use the browser's install or add-to-home
screen command.

## Using the app

Before December 1, a demonstration is available and does not create history.
On a scheduled date, review the safety notice and equipment, then start the
five-second preparation countdown. The fixed workout follows automatically.
Training days begin with five gradually more active minutes of chair and
supported movements. Recovery days retain a gentle warm-up. No heart-rate zone
is calculated: keep the effort conversational and slow down whenever needed.
Use **Preview today's workout**, or select a date in the Progress calendar, to
open a preview of its equipment and phases without starting or changing the
prescription. Close the preview or press Escape to return.
Pause, resume, stop and mute remain available on the workout screen. Closing,
refreshing or backgrounding the page interrupts the session; resume explicitly
when ready. Time the app cannot confirm is not credited. A stopped workout is
incomplete. The app does not provide a second workout after completion.
**Instructions & safety** pauses the timer and opens full movement directions;
close it and press **Resume** to continue. A stopped workout cannot be resumed.
If the scheduled day passes while a workout is interrupted or active, it is
stopped and recorded incomplete rather than moved to the following day.

For circuit intervals, 10 reps are suggested, not required. Count each side as
one rep when alternating, move with control, and stop when the timer ends;
never rush to finish the count. Audio announces the movement and suggested
reps briefly, using the device's available voice. Some illustrations alternate
between start and movement poses; others are static diagrams. They are
schematic, not demonstrations of timing, and respect reduced-motion settings.
The core workout screen is designed for a phone without page scrolling;
instruction dialogs and accessibility zoom may require scrolling.

For weekday reminders, use **Download weekday calendar reminders** on your
phone. Open the downloaded file and add its separate recurring event to your
calendar; allow calendar notifications and confirm the imported event retains
its 30-minute alert. It schedules a 10 a.m. event on weekdays from December 1
through January 1, with a 9:30 a.m. alert in the calendar's local time. It
does not modify an existing calendar block and may appear alongside it.
Calendar import and background delivery depend on the phone and calendar app;
the browser app itself cannot guarantee notifications while closed.

Optional measurements can be recorded in Progress and never block exercise.
The preparation dialog always offers an optional current-weight entry and
indicates whether a weight has already been recorded in the local
Monday-to-Sunday week. Progress tracks recorded weights against the 270 lb
goal. Entries without an identifiable lb or kg unit are not used in that tracker.
Band colors vary by manufacturer. In the pre-workout review or Progress,
identify the manufacturer and select compatible long and/or loop band colors
using its guidance. If a band feels too easy, you can select another compatible
color; do not infer resistance from a color alone. Choose resistance you can
control while breathing normally and speaking comfortably; use less resistance
or no band if needed. This is not medical clearance.
Use the same form, timing and resistance for any comparison; do not exert
maximally. On baseline and reassessment days the relevant existing workout
interval is identified, and an optional count can be saved after completion.
The January 1 report guides you through your recorded comparisons and optional
observations without adding exercise time.

Progress also contains an optional vibration-platform configuration for the
device's manual, model, capacity and user-reported safety attestations. These
details do not verify the device or enable its use; the platform remains
unavailable. The configuration, including weight and clearance attestation,
is local and is included in unencrypted JSON backups. You can delete it in
Progress.

Export a JSON backup regularly. Browser storage is local to the
browser profile and may be cleared or evicted. JSON backups are unencrypted;
store them privately. Restore merges records by their IDs and replaces the
current interrupted snapshot and, for version 2 or later backups, the platform
configuration. Version 3 backups also include band guidance; older backups
leave any existing band guidance unchanged. Version 1 backups leave any
existing platform configuration unchanged. CSV exports the session history.

## Design and verification

The program and exercise library live in `src/program`; the timestamp-based
timer and IndexedDB storage live in `src/engine`. See
[research notes](docs/research.md), [architecture](docs/architecture.md), and
[validation and known risks](docs/validation.md). This is not medical advice,
and optional speech is supplementary to the on-screen instructions.
