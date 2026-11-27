// Input validation only. Order follows docs/CONTRACT.md:
// INVALID_NOW, UNKNOWN_EVENT, INVALID_STUDENT_ID, INVALID_NAME.

export const MESSAGES = {
  INVALID_NOW: 'The current date and time must look like "YYYY-MM-DD HH:MM", for example 2026-11-27 11:00.',
  UNKNOWN_EVENT: "This event does not exist. Please choose one of the listed events.",
  INVALID_STUDENT_ID: "The student ID must be two digits, one capital letter and six digits, for example 24B031234.",
  INVALID_NAME: "The full name must be 2 to 40 characters and may contain only letters, spaces, hyphens and apostrophes.",
};

const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/;
const STUDENT_ID = /^\d{2}[A-Z]\d{6}$/;
const NAME = /^[\p{L} '-]+$/u;
const HAS_LETTER = /\p{L}/u;

function text(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

// True for a real calendar date-time in "YYYY-MM-DD HH:MM". No time zone is involved:
// Date.UTC is used only to check that the day exists in the month.
export function isValidDateTime(value) {
  const m = DATE_TIME.exec(value);
  if (!m) return false;
  const [year, month, day, hour, minute] = m.slice(1).map(Number);
  if (month < 1 || month > 12 || hour > 23 || minute > 59) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

function invalid(reasonCode) {
  return { status: "INVALID", reasonCode, message: MESSAGES[reasonCode] };
}

// Returns null when the request is valid, otherwise { status: "INVALID", reasonCode, message }.
export function validateRequest({ studentId, fullName, eventId, now } = {}, events = []) {
  if (!isValidDateTime(text(now))) return invalid("INVALID_NOW");
  const id = text(eventId);
  if (!events.some((e) => e.id === id)) return invalid("UNKNOWN_EVENT");
  if (!STUDENT_ID.test(text(studentId))) return invalid("INVALID_STUDENT_ID");
  const name = text(fullName);
  if (name.length < 2 || name.length > 40 || !NAME.test(name) || !HAS_LETTER.test(name)) return invalid("INVALID_NAME");
  return null;
}
