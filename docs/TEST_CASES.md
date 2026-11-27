# Common test suite (written before implementation; identical for both solutions)
Start from fresh sample data (Reset). Run in order — T1–T4 share state on E1. Now = 2026-11-27 11:00 unless stated.

| # | Type | Input | Expected |
|---|---|---|---|
| T1 | normal | 24B000101, "Aruzhan Bekova", E1 | REGISTERED / OK, E1 seatsLeft 1 |
| T2 | repeated operation | 24B000101, "Aruzhan Bekova", E1 again | REJECTED / ALREADY_REGISTERED, seatsLeft still 1 |
| T3 | boundary (last seat) | 24B000102, "Timur Seitkali", E1 | REGISTERED / OK, seatsLeft 0 |
| T4 | full | 24B000103, "Dana Omarova", E1 | REJECTED / EVENT_FULL, seatsLeft 0 |
| T5 | deadline passed | 24B000104, "Ali Nurlanov", E3 | REJECTED / DEADLINE_PASSED |
| T6 | boundary (now = deadline) | 24B000105, "Mira Kassym", E2, now 2026-11-27 12:00 | REJECTED / DEADLINE_PASSED |
| T7 | boundary (1 min before) | 24B000105, "Mira Kassym", E2, now 2026-11-27 11:59 | REGISTERED / OK, E2 seatsLeft 49 |
| T8 | invalid input | "abc", "Test User", E1 | INVALID / INVALID_STUDENT_ID, message shown |
| T9 | invalid input (boundary 41 chars) | 24B000106, name of 41 letters, E2 | INVALID / INVALID_NAME |
| T10 | error feedback / output safety | 24B000107, "<img src=x onerror=alert(1)>", E2 | INVALID / INVALID_NAME, text shown as plain text, no script runs |
| T11 | repeated operation (reset) | press Reset sample data | E1 seatsLeft 2, E2 50, lists back to sample data |
