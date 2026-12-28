# Project status

| Stage | State | Evidence or next action |
| --- | --- | --- |
| Audit | Complete | Started from GitHub main at ac94915. Traced the portal, patient, doctor, pharmacy, ambulance, and admin routes and reproduced broken handoffs and missing API startup. |
| Implementation | Complete | Demo profiles, case-scoped bookings and prescriptions, pharmacy routing, local documents, vitals validation, and Express startup are in separate commits. |
| Integration | Complete | The browser demo shares bookings, prescriptions, pharmacy requests and SOS status across roles. Cases resolve to their originating patient profile. |
| Verification | In progress | Five HTTP tests passed. The browser suite covers eight synthetic workflows. Run it with lint and a production build against the delivery commit. |
| GitHub and CI | In progress | Verify the pull request on GitHub Actions before merging into main. |
| Deployment | Pending destination | No live service target was provided. |

Real authentication, authorization, shared storage, remote consultations, and connections to emergency dispatch and insurance providers require live services. Browser checks use synthetic data and block requests to external providers.

## 3D homepage and demo persistence

| Stage | State | Evidence or next action |
| --- | --- | --- |
| Implementation | Passed | Three.js models and GSAP ScrollTrigger on the role portal. Express serves the built frontend and saves demo snapshots to server/data per browser cookie. |
| Verification | Passed | Five server tests and nine Playwright workflows passed, including profile recovery after local storage removal. Lint and production build passed. |
| Delivery | In progress | Merge feature/medical-motion into main and verify GitHub Actions. |

Run npm --prefix frontend run build followed by npm --prefix server start. Open http://127.0.0.1:3001. Use fictional records only. The demo uses browser sessions, local JSON files and last-write-wins snapshots. Account security and external integrations remain outside this demo.

### Portal visual update
Used the doctor dashboard as the blue and gold reference. Shared CSS adds depth and motion with reduced-motion support. Kept the WebGL scene on the landing page to avoid rendering overhead during care workflows. Restyled registration and corrected tablet navigation.
Validation included seven entry pages at 390 and 1280 pixels, doctor navigation at 1080 pixels, production build, lint and nine passing browser tests. Next check is main CI.
