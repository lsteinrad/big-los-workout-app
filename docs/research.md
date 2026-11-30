# Research notes and evidence limitations

**Status (2026-11-30):** web_fetch was permitted for most sources below; they
were actually opened and read, and only the claims listed under "Read and
verified" are supported. Some sources returned errors (see "Not verified").
No source was bypassed. This document does not establish that the program is
medically appropriate and is not a clinical or exercise-professional review.

## Read and verified

| Topic | Source (read 2026-11-30) | Claim actually supported | App design implication |
| --- | --- | --- | --- |
| Talk test, relative effort | [CDC: measuring intensity](https://www.cdc.gov/physical-activity-basics/measuring/index.html) (page dated Dec. 4, 2025) | Moderate effort is 5-6 on a 0-10 scale (0 = sitting, 10 = maximal). Moderate: can talk but not sing; vigorous: cannot say more than a few words without a breath. | Use a conversational-pace cue and avoid maximal effort. |
| High BP and exercise | [AHA: Getting Active to Control High Blood Pressure](https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/getting-active-to-control-high-blood-pressure) | Start gradually; people with cardiovascular disease or other pre-existing conditions should check with a healthcare professional; holding the breath can raise blood pressure, so breathe regularly; warm up and cool down (stopping too quickly can drop BP sharply); resistance bands are listed as an option; ">150 min/week moderate" is a general goal. | Past high BP is not clearance: prompt clinician consultation, breathing cue, warm-up/cool-down, gradual progression. That page does not list stop-during-exercise symptoms (see the emergency-symptoms row). |
| Emergency warning symptoms | [AHA: Warning Signs of a Heart Attack](https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack) (last reviewed Dec 12, 2024); [CDC: About Heart Attack](https://www.cdc.gov/heart-disease/about/heart-attack.html) (Oct. 24, 2024) | Heart-attack warning signs: chest discomfort (pressure, squeezing, fullness, pain; lasting more than a few minutes or returning), discomfort in arm(s), back, neck, jaw or stomach (AHA) / shoulders (CDC), shortness of breath, cold sweat, nausea, lightheadedness/faintness, unusual tiredness; AHA also lists rapid or irregular heartbeat. Both say to call 911 immediately, even if unsure (AHA). | Supports an emergency-symptom list and a call-emergency-services message. These pages describe heart-attack signs generally, NOT exercise-specific stop criteria, pause durations, or when it is safe to resume; those remain unsourced. |
| Older adults, chair options, conditions | [CDC: Older adults activity recommendations](https://www.cdc.gov/physical-activity-basics/adding-older-adults/index.html) | Adults 65+: 150 min moderate aerobic, 2+ days muscle strengthening, balance activities; chair or desk exercises suggested as a starting point; with a chronic condition, ask a doctor whether it limits activity; restart at a lower level after a break. | Supports variety, chair-based starts and clinician check. It says nothing about chair weight ratings, band handling or mat transitions. |
| Storage persistence | [MDN: storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | Default storage is best-effort; `navigator.storage.persist()` can opt in to persistence (Firefox prompts; Safari/Chromium decide automatically from user history); persistent data is evicted only by user action; private browsing may delete data when the session ends; quotas are per origin and browser-specific. | IndexedDB is not a guaranteed backup; keep the export option. (Page was read through the Firefox quota section; later Chrome/Safari quota figures were not read and are not cited.) |
| Timers | [MDN: setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout) (section "Reasons for longer delays than specified") | Timers can fire late; inactive tabs are throttled (Firefox desktop min 1 s, Firefox Android min 15 min and may unload the tab; Chrome throttles/intensively throttles hidden pages, once per minute after >5 min hidden); busy threads delay callbacks. | Do not count time by decrementing per tick; use timestamps and treat visibility changes/gaps as interruptions. Clock-change behavior is not covered by this page. |
| Offline | [MDN: Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation) | A service worker can fetch and cache app resources on install and serve them from the cache (cache-first strategy) when offline. Only the first part of the page was read. | Offline use needs one prior online load. |
| Installability | [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) | A manifest is required; Chromium browsers require name/short_name, 192 px and 512 px icons, start_url, display, and no related-apps preference; HTTPS or localhost/127.0.0.1 is required; a service worker is not required for installability. | Static HTTPS host required. iOS/Safari and Firefox install behavior were not covered. |
| Speech | [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API), [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) | Synthesis uses the device's voices (`getVoices()`, `voiceschanged` fires when the list changes); recognition may run remotely unless on-device is required. SpeechSynthesis is described as widely available since Sept 2018. | Speech is supplemental; the voice list varies by device and may change. Claims about autoplay/user-interaction requirements and offline voices were not on the pages read and are unverified. |
| Accessibility | [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/) (Recommendation, 12 Dec 2024) | Only the abstract/status was read: testable, technology-independent success criteria; following them does not address every user need. | Individual success criteria (target size, focus, pause/stop, motion) were not read here; conformance is not claimed. |

## Not verified / blocked

- **NIA** (`nia.nih.gov/health/exercise-and-physical-activity` and two
  sub-pages): HTTP 405; nothing read. No claim relies on it.
- **AHA original link** `.../physical-activity-and-blood-pressure`: "page not
  found". The AHA "warning-signs-during-exercise" URL I tried also returned
  "page not found".
- **Exercise-specific stop symptoms:** not found in a permitted source. CDC
  `.../physical-activity-basics/safety/` returned 404. Only the general
  heart-attack signs above are verified; the app must not present them as a
  complete or exercise-specific list, and must not claim any BP threshold or
  clearance criterion.
- **Resistance-band inspection and secure handling:** not verified. The
  THERABAND instructions index page was read (it lists an English "Resistance
  Band & Tubing Instruction Manual" PDF), but the PDF link returned 404 both
  as listed and with encoded parentheses, so no manual text was read. AHA
  (above) only lists bands as an option. No inspection, replacement,
  anchoring or tension claim is made; the manufacturer's manual for the
  actual band is required.
- **Whole-body vibration:** not verified. Mayo Clinic's vibration-machine
  page returned 403 and was not pursued further; FDA and NIOSH URLs tried
  returned 404; the HSE page read covers hand-arm vibration only (an index,
  not applicable to platforms). No frequency, amplitude, duration,
  contraindication or suitability claim is made. The device-specific manual
  and clinician guidance are still required, and the platform is not
  prescribed.
- **Chair weight ratings and mat transitions:** no source read.
- NCBI Bookshelf (`NBK549923`) served a browser check instead of content; I did not attempt to
  bypass it. A guessed PMC article was unrelated and not used.
- Web pages can change; each was read on the dates above only.

## Dependencies and unresolved risks

The static React, TypeScript, Vite, Tailwind, IndexedDB, Web Speech, service
worker, Vitest and Playwright stack follows the requested direction without
accounts or external AI. Deployment requires a suitable static HTTPS host.
Browser storage is not a medical record or a backup. The proposed activity
content, illustrations, mat transitions, blood-pressure precautions and
platform policy have not been independently reviewed by a clinician or
exercise professional. Primary sources were read for the general topics listed
above, but not for exercise-specific stop criteria, band handling or
whole-body vibration (see "Not verified / blocked"). Real-device validation and
professional review are needed before relying on the application for training.
