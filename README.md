# Barangay Alert & Evacuation Tracker

A course project for ITPFE 1 – Web Systems and Technologies 2 (Davao Oriental State University). Backend and frontend are served together by Express.

## Just run it

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000 — **not** VS Code Live Server and not `file://`. If you see `Request failed (405)` or `Failed to fetch`, you opened the wrong place or the server stopped; close it and use the URL above. Double-clicking `index.html` now shows a warning page instead of a blank spinner.

Notes:
- `.env` sets `PORT`, `DB_PATH`, and `JWT_SECRET`; change the secret for any real deployment.
- SQLite database is created/seeded automatically at `server/db/barangay.db`; run `npm run seed` to reset demo data.
- Sample accounts:
  - Official: `official@mati.gov.ph` / `Official123!`
  - Resident: `juan@example.com` / `Resident123!`
  - Resident (extra): `maria@example.com` / `Maria12345`
- Passwords are bcrypt hashes; login returns a JWT stored in `localStorage` as `ba_token`.
- Officials can verify/resolve/delete alerts and manage centers; residents post unverified reports and see only their own check-ins.
- New registrations are always residents; use the seeded official account above for official actions.

## Tech choices (justified)
- `express`: minimal, widely taught HTTP server and static file server for the REST API.
- `node:sqlite`: built-in SQLite driver, no native module to compile.
- `bcryptjs`: pure-JS password hashing; `jsonwebtoken`: signed expiring tokens.
- `dotenv`: reads `.env` so secrets/config are not hard-coded.

## Media to replace for real deployment
- `src/assets/images/go-bag.svg` → real local photo in `.webp` (small, good quality, offline-friendly).
- `src/assets/media/preparedness.mp4` → real preparedness video in `.mp4` H.264 + AAC (best phone/browser support).
- `src/assets/media/preparedness.vtt` → captions; update wording to match the real video.
- Hotline numbers on `safety-tips.html` are samples — verify with actual Mati City MDRRMO.

## Security note
Activity 6 uses SQLite, bcrypt hashes, JWT, and ownership/role checks. This is still a course demo: use HTTPS, a strong `JWT_SECRET`, rate limiting, and proper input validation in production.



Francis Dave Canete
Crischan Jade Cabanig
Alingalan