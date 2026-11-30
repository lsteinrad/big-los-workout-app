# Research notes and evidence limitations

**Release limitation:** source retrieval was denied in the execution
environment. The links below are candidate primary references, not verified
citations; they must be opened and checked before any claim of completed
research or clinical review. This document does not establish that the program
is medically appropriate.

| Topic | Candidate reference | Design implication and risk to verify |
| --- | --- | --- |
| Beginner activity and talk test | [CDC: measuring intensity](https://www.cdc.gov/physical-activity-basics/measuring/index.html) | The UI asks for a conversational pace and does not encourage maximal effort. A professional should review the program for the individual. |
| Blood pressure and exercise | [American Heart Association: physical activity and blood pressure](https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/physical-activity-and-blood-pressure) | Past high blood pressure is not proof of control or clearance. The app directs the user to consult a clinician, breathe naturally, and stop for warning symptoms. |
| Movement and chair safety | [National Institute on Aging: exercise and physical activity](https://www.nia.nih.gov/health/exercise-and-physical-activity) | Use a stable, weight-rated chair; transitions occur inside scheduled time. Band-specific instructions and illustrations need expert review. |
| Whole-body vibration | Device-specific manufacturer manual and clinician guidance are required; neither is available here. | No frequency, amplitude, intensity, or claims are invented. The platform is not prescribed. A verified device-specific configuration is not implemented. |
| Local storage and eviction | [MDN: storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | IndexedDB is local to the browser profile. The app requests persistent storage where available and offers unencrypted backup. Neither prevents user deletion or guarantees preservation. |
| Timers and suspension | [MDN: delayed timeouts](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#reasons_for_delays_longer_than_specified) | Timestamp-based confirmed progress is interrupted on visibility changes, reload or suspicious gaps. Clock adjustments and short undetectable gaps remain limitations. |
| Offline and installation | [MDN: offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation), [installable PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) | A generated service worker caches the built app after a first online load; HTTPS or localhost is required. Install and eviction behavior vary by browser. |
| Speech | [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | Speech is supplemental; visual instructions remain available. Voices and offline behavior vary; audio may be unavailable or require user interaction. |
| Accessibility | [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Large controls, keyboard focus, readable instructions, pause and reduced-motion support are intended. Automated checks alone cannot prove conformance or accessibility. |

## Dependencies and unresolved risks

The static React, TypeScript, Vite, Tailwind, IndexedDB, Web Speech, service
worker, Vitest and Playwright stack follows the requested direction without
accounts or external AI. Deployment requires a suitable static HTTPS host.
Browser storage is not a medical record or a backup. The proposed activity
content, illustrations, mat transitions, blood-pressure precautions and
platform policy have not been independently reviewed by a clinician or
exercise professional. Research access and real-device validation are needed
before relying on the application for training.
