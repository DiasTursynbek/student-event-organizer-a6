// Core rules: pure functions, the given state is never mutated.
import { SAMPLE_EVENTS } from "./data.js";
import { validateRequest } from "./validation.js";

export const MESSAGES = {
  OK: "You are registered for this event.",
  EVENT_FULL: "Sorry, this event is full. No seats are left.",
  DEADLINE_PASSED: "Sorry, the registration deadline for this event has passed.",
  ALREADY_REGISTERED: "This student ID is already registered for this event.",
};

export function seatsLeft(event) {
  return event.capacity - event.registrations.length;
}

// A fresh deep copy of the original sample data.
export function resetState() {
  return structuredClone(SAMPLE_EVENTS);
}

function text(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

// request: { studentId, fullName, eventId, now }; state: array of events.
// Returns { result: { status, reasonCode, message, seatsLeft }, state }.
// The returned state is a new object only on REGISTERED; otherwise it is the given state.
export function register(state, request = {}) {
  const eventId = text(request.eventId);
  const event = state.find((e) => e.id === eventId);
  const outcome = (status, reasonCode, message, newState = state) => ({
    result: { status, reasonCode, message, seatsLeft: event ? seatsLeft(event) : null },
    state: newState,
  });

  const invalid = validateRequest(request, state);
  if (invalid) return outcome(invalid.status, invalid.reasonCode, invalid.message);

  const studentId = text(request.studentId);
  const fullName = text(request.fullName);
  const now = text(request.now);

  // "YYYY-MM-DD HH:MM" strings of equal length compare correctly as text.
  if (now >= event.deadline) return outcome("REJECTED", "DEADLINE_PASSED", MESSAGES.DEADLINE_PASSED);
  if (event.registrations.some((r) => r.studentId === studentId)) {
    return outcome("REJECTED", "ALREADY_REGISTERED", MESSAGES.ALREADY_REGISTERED);
  }
  if (seatsLeft(event) <= 0) return outcome("REJECTED", "EVENT_FULL", MESSAGES.EVENT_FULL);

  const updated = { ...event, registrations: [...event.registrations, { studentId, fullName }] };
  const newState = state.map((e) => (e.id === event.id ? updated : e));
  return {
    result: { status: "REGISTERED", reasonCode: "OK", message: MESSAGES.OK, seatsLeft: seatsLeft(updated) },
    state: newState,
  };
}
