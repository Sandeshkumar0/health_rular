# Health Rular

A React and Express demo for patients, doctors, pharmacies, ambulance teams, and hospital administrators.

## Run locally

Use Node.js 22. From the repository root, install both applications.

~~~sh
npm ci --prefix server
npm ci --prefix frontend
~~~

In one terminal, run the demo API.

~~~sh
npm --prefix server start
~~~

In a second terminal, run the frontend and open http://localhost:5173.

~~~sh
npm --prefix frontend run dev
~~~

Vite forwards API requests to http://127.0.0.1:3001. The API exposes a health endpoint at /api/health. Open the portal from the home page to create a sample patient or switch to a staff demo. Keep the same browser and site URL when switching roles to see shared demo records.

## Verify

~~~sh
npm --prefix server test
npm --prefix frontend run lint
npm --prefix frontend run build
cd frontend
npx playwright install chromium
npm test
~~~

Playwright starts the frontend and API when their ports are free. On Linux, use `npx playwright install --with-deps chromium` if system browser dependencies are missing.

## Demo scope

Use synthetic data. Demo profiles, appointments, requests, and document files are stored in the browser. Staff views have demo access and real authentication, authorization, and a shared database are pending. Triage, ICU and insurance estimates, administration metrics, and emergency dispatch are simulations. The video workflow uses the local camera and microphone when available. It has no remote patient connection. Browser tests exercise local workflows and block external services such as maps and messaging.

## Implementation guides

- [Project status](PROJECT_STATUS.md)
- [Component structure](frontend/COMPONENT_STRUCTURE.md)
- [Prescription workflow](frontend/PRESCRIPTION_WORKFLOW.md)
- [Dashboard overview](frontend/DASHBOARD_UPGRADE_SUMMARY.md)
