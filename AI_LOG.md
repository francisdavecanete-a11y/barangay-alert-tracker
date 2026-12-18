# AI_LOG.md

## Entry 1 — Project setup and Activity 1+ deployed skeleton
- **Asked:** "Start the web system deploy both backend and frontend" after approving the folder structure, data model, and API table.
- **Gave:** Express ES-module server, in-memory REST API for auth/alerts/centers/checkins, semantic responsive HTML pages, vanilla ES-module MVC front end, CSS design tokens, sample Mati City data, and placeholder media.
- **Kept:** Folder structure, semantic landmarks, CSS custom properties, dark mode, severity badges with icons+labels, pure `logic.js`, MVC views/controller/model, API endpoint shapes from the plan.
- **Changed:** Used in-memory demo auth (`demo-token-*`) and plain demo passwords temporarily so the app runs before Activity 6; pagination/search implemented early because the front-end list needs it.
- **Rejected:** React/Vue/jQuery, CDN assets, CSS frameworks, real database/JWT in this step (out of order), inventing hotline numbers as real (marked samples to verify).
- **Why:** Keep each activity runnable; defer security-sensitive work to Activity 6 where it belongs; no fake claims about official contacts.

## Entry 2 — Fix `Request failed (405)` on the demo login
- **Asked:** User reported `Request failed (405)` and said the demo account seemed wrong.
- **Gave:** Reproduced login in a real browser: both demo accounts worked on `http://localhost:3000`. Added a dev-only API base override for common static-server ports (`5500`, `5173`, `8000`, `8080`), local-origin CORS with `OPTIONS` preflight handling, a friendly 405 message in `model.js`, README warning, and an inline SVG favicon.
- **Kept:** Same-origin `/api` when served by Express; demo credentials unchanged because server-side login was verified correct.
- **Changed:** `src/js/config.js`, `server/middleware/cors.js` (new), `server/app.js`, `src/js/model.js`, `README.md`, all HTML pages (favicon link).
- **Rejected:** Changing passwords (verified correct), adding a CORS library, allowing all origins in production.
- **Why:** 405 came from opening the HTML through Live Server/static hosting, where POST `/api/auth/login` is not allowed. The API now receives the request on port 3000, and local CORS keeps the browser happy. Trade-off: CORS is restricted to localhost/127.0.0.1 origins only; production should still serve API and front end from the same origin.

## Entry 3 — Fix `Failed to fetch` from `file://`
- **Asked:** User then reported `Failed to fetch` while the opened file was `c:\...\src\index.html`.
- **Gave:** Reproduced in a real browser: Chrome blocks `js/controller.js` from `file://` with a CORS error, so no API request ever starts. Changed all pages to load only a classic `src/js/boot.js`; on HTTP it injects the `type="module"` script, while on `file://` it shows a clear message and the correct URL. Removing the static module tag also stops Chrome's preload scanner from requesting it. Wrapped `fetch()` in `try/catch` in `model.js` to show "Run npm run dev..." when the server is stopped/unreachable. Updated README.
- **Kept:** All normal HTTP behaviour unchanged; no extra library.
- **Changed:** `src/js/boot.js` (new), eight HTML pages, `src/js/model.js`, `README.md`.
- **Rejected:** Changing API routes or credentials again (both verified working), using `fetch` with `mode: 'no-cors'` (would hide real errors and return unusable responses).
- **Why:** Browsers intentionally forbid ES modules and API calls from `file://`; the only correct fix is serving through HTTP. The guard turns a confusing blank spinner/network error into an instruction a student can follow.

## Entry 4 - Activity 6 database + basic login
- **Asked:** "e implement ang activity 6 bro" after confirming items 1-5 were met but the database/login item was still demo-only.
- **Gave:** SQLite via built-in `node:sqlite`, bcrypt password hashes with `bcryptjs`, expiring JWTs with `jsonwebtoken`, automatic seed plus `npm run seed`, and DB-backed users/alerts/centers/check-ins.
- **Kept:** Same MVC front end, API shapes, demo credentials, and official/resident rules; registration still creates residents only.
- **Changed:** Added `server/db.js`, `server/data/{users,seed}.js`, `server/scripts/seed.js`; rewrote auth middleware and all four route modules around SQL; updated `README.md`, `requests.http`, and dependencies.
- **Rejected:** Native `sqlite3`/`bcrypt` builds, plain-text demo tokens, and self-registered official accounts.
- **Why:** Completes the self-study database + login activity without native compilation, while keeping the app runnable with `npm run dev`.


