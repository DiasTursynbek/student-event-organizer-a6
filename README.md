# Student Event Organizer

Assignment #06 (Software Engineering) — Dias Tursynbek, 24B032073. Feature: "Register for an event", implemented in code (this folder) and in Appsmith (`lowcode/`, live: https://app.appsmith.com/app/student-event-organizer-a6/page1-6b091eb60bd2f1c8de87124f).

Small static web app (HTML + JavaScript ES modules, no dependencies). Fictional sample data only.
Feature: **Register for an event** (rules in `docs/CONTRACT.md`).

## Run
```bash
npm start        # http://127.0.0.1:8080
npm test         # node:test unit tests
```
Requires Node.js 20 or newer. No install step: the project has no dependencies.

Open the page, fill in Student ID (e.g. `24B031234`), Full name, Event and "Now" (default `2026-11-27 11:00`),
then press **Register**. **Reset sample data** restores the original events and the default "Now". Data is kept in memory only.

## Structure
- `src/data.js` — sample events
- `src/validation.js` — input validation (`validateRequest`)
- `src/registration.js` — pure core (`register`, `seatsLeft`, `resetState`)
- `src/view.js` — DOM output (textContent only)
- `src/main.js`, `index.html` — page and wiring
- `tests/registration.test.js` — tests T1–T11 plus extra checks

See `docs/CONTRACT.md` (feature contract) and `docs/TEST_CASES.md` (common test suite).
