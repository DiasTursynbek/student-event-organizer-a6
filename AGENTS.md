# AGENTS.md — Student Event Organizer

## Purpose
Static web app (HTML + ES modules, no dependencies). Feature: register a student for a campus event. Fictional data only; no backend, login, payments or real personal data.

## Structure
- `src/data.js` — fictional sample events (never edit to make a test pass)
- `src/validation.js` — input validation only
- `src/registration.js` — core rules (pure functions, never mutate the input state)
- `src/view.js` — user-facing output (DOM via textContent only, never innerHTML with user data)
- `src/main.js` — wiring; `index.html` — page
- `tests/*.test.js` — node:test; `docs/CONTRACT.md`, `docs/TEST_CASES.md` — the contract and the common tests

## Commands (safe)
`npm test`, `npm start` (local server on 127.0.0.1), `node --check <file>`.

## Rules
- Keep the contract in docs/CONTRACT.md; do not change rules or sample data without the owner.
- No dependencies, no network calls, no secrets, no localStorage of personal data.
- No git commit/push, no deploys, no destructive commands; the owner reviews every diff.
- Add a regression test for every fix; never delete or weaken a test.
