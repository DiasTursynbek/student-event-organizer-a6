# Feature contract — Student Event Organizer: "Register for an event"

Same inputs, outputs and rules for the code-based and the low-code solution.

## User story
As a student, I want to register for a campus event with my student ID and name, so that I get a seat or a clear reason why I cannot.

## Sample data (fictional)
| Event id | Title | Capacity | Registration deadline | Already registered |
|---|---|---|---|---|
| E1 | AI Club Workshop | 3 | 2026-12-05 18:00 | 24B000001 Sample Student |
| E2 | Career Fair Prep | 50 | 2026-11-27 12:00 | — |
| E3 | Hackathon Briefing | 30 | 2026-11-20 18:00 | — |

Simulated clock: "Now" is an input (default 2026-11-27 11:00) so tests are repeatable.

## Inputs
- studentId: text, format two digits + one capital letter + six digits (e.g. 24B031234)
- fullName: text, 2–40 characters, letters (any alphabet), spaces, hyphen or apostrophe only, and at least one letter
- eventId: one of E1, E2, E3
- now: date-time "YYYY-MM-DD HH:MM"

## Outputs
- status: REGISTERED | REJECTED | INVALID
- reasonCode: OK | EVENT_FULL | DEADLINE_PASSED | ALREADY_REGISTERED | INVALID_STUDENT_ID | INVALID_NAME | UNKNOWN_EVENT | INVALID_NOW
- message: plain-English text shown to the user
- seatsLeft: seats left in the event after the operation
- registration list of the event (changes only on REGISTERED)

## Rules and acceptance criteria
- AC1: valid input, free seat, now before the deadline -> REGISTERED; seatsLeft decreases by 1 and the student appears in the list.
- AC2: event full (seatsLeft = 0) -> REJECTED / EVENT_FULL; nothing changes.
- AC3: now at or after the deadline -> REJECTED / DEADLINE_PASSED; nothing changes.
- AC4: the same student ID for the same event again -> REJECTED / ALREADY_REGISTERED; no duplicate (repeated operation is safe).
- AC5: invalid student ID, invalid name, unknown event or invalid "now" -> INVALID with an understandable message; nothing changes.
- AC6: failure handling and output safety: every result shows a reason message; input is always displayed as plain text (never as HTML); "Reset sample data" restores the original data.

Order of checks: INVALID_NOW, UNKNOWN_EVENT, INVALID_STUDENT_ID, INVALID_NAME -> DEADLINE_PASSED -> ALREADY_REGISTERED -> EVENT_FULL -> REGISTERED.
