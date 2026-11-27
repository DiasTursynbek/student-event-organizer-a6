import { test } from "node:test";
import assert from "node:assert/strict";
import { register, resetState, seatsLeft } from "../src/registration.js";
import { SAMPLE_EVENTS } from "../src/data.js";

const NOW = "2026-11-27 11:00";
const req = (studentId, fullName, eventId, now = NOW) => ({ studentId, fullName, eventId, now });
const event = (state, id) => state.find((e) => e.id === id);

function check(result, status, reasonCode) {
  assert.equal(result.status, status);
  assert.equal(result.reasonCode, reasonCode);
  assert.ok(result.message && result.message.length > 0, "message must be shown");
}

test("T1-T4: E1 sequence on the same state", () => {
  let state = resetState();

  let out = register(state, req("24B000101", "Aruzhan Bekova", "E1"));
  check(out.result, "REGISTERED", "OK");
  assert.equal(out.result.seatsLeft, 1);
  state = out.state;
  assert.ok(event(state, "E1").registrations.some((r) => r.studentId === "24B000101"));

  out = register(state, req("24B000101", "Aruzhan Bekova", "E1"));
  check(out.result, "REJECTED", "ALREADY_REGISTERED");
  assert.equal(out.result.seatsLeft, 1);
  assert.equal(event(out.state, "E1").registrations.length, 2);
  state = out.state;

  out = register(state, req("24B000102", "Timur Seitkali", "E1"));
  check(out.result, "REGISTERED", "OK");
  assert.equal(out.result.seatsLeft, 0);
  state = out.state;

  out = register(state, req("24B000103", "Dana Omarova", "E1"));
  check(out.result, "REJECTED", "EVENT_FULL");
  assert.equal(out.result.seatsLeft, 0);
  assert.equal(event(out.state, "E1").registrations.length, 3);
});

test("T5: deadline passed", () => {
  const { result } = register(resetState(), req("24B000104", "Ali Nurlanov", "E3"));
  check(result, "REJECTED", "DEADLINE_PASSED");
});

test("T6: now equals the deadline", () => {
  const { result } = register(resetState(), req("24B000105", "Mira Kassym", "E2", "2026-11-27 12:00"));
  check(result, "REJECTED", "DEADLINE_PASSED");
});

test("T7: one minute before the deadline", () => {
  const { result } = register(resetState(), req("24B000105", "Mira Kassym", "E2", "2026-11-27 11:59"));
  check(result, "REGISTERED", "OK");
  assert.equal(result.seatsLeft, 49);
});

test("T8: invalid student ID", () => {
  const { result } = register(resetState(), req("abc", "Test User", "E1"));
  check(result, "INVALID", "INVALID_STUDENT_ID");
});

test("T9: 41-letter name is invalid", () => {
  const { result, state } = register(resetState(), req("24B000106", "A".repeat(41), "E2"));
  check(result, "INVALID", "INVALID_NAME");
  assert.equal(event(state, "E2").registrations.length, 0);
});

test("T10: HTML in the name is invalid and stored nowhere", () => {
  const before = resetState();
  const { result, state } = register(before, req("24B000107", "<img src=x onerror=alert(1)>", "E2"));
  check(result, "INVALID", "INVALID_NAME");
  assert.equal(event(state, "E2").registrations.length, 0);
});

test("T11: reset restores the sample data", () => {
  let state = resetState();
  state = register(state, req("24B000101", "Aruzhan Bekova", "E1")).state;
  state = register(state, req("24B000105", "Mira Kassym", "E2", "2026-11-27 11:59")).state;
  state = resetState();
  assert.equal(seatsLeft(event(state, "E1")), 2);
  assert.equal(seatsLeft(event(state, "E2")), 50);
  assert.deepEqual(state, SAMPLE_EVENTS);
});

test("resetState returns a copy, not the sample data itself", () => {
  const state = resetState();
  assert.notEqual(state, SAMPLE_EVENTS);
  state[0].registrations.push({ studentId: "24B999999", fullName: "X Y" });
  assert.equal(SAMPLE_EVENTS[0].registrations.length, 1);
});

test("the input state is not mutated", () => {
  const state = resetState();
  const snapshot = structuredClone(state);
  const cases = [
    req("24B000101", "Aruzhan Bekova", "E1"), // REGISTERED
    req("24B000001", "Sample Student", "E1"), // ALREADY_REGISTERED
    req("24B000104", "Ali Nurlanov", "E3"), // DEADLINE_PASSED
    req("abc", "Test User", "E1"), // INVALID
  ];
  for (const c of cases) {
    register(state, c);
    assert.deepEqual(state, snapshot);
  }
  const out = register(state, cases[0]);
  assert.notEqual(out.state, state);
  assert.notEqual(event(out.state, "E1").registrations, event(state, "E1").registrations);
});

test("a 40-character name is accepted", () => {
  const { result } = register(resetState(), req("24B000108", "A".repeat(40), "E2"));
  check(result, "REGISTERED", "OK");
});

test("inputs are trimmed", () => {
  const { result, state } = register(resetState(), req(" 24B000109 ", "  Aida Sun  ", " E2 ", " 2026-11-27 11:00 "));
  check(result, "REGISTERED", "OK");
  assert.deepEqual(event(state, "E2").registrations[0], { studentId: "24B000109", fullName: "Aida Sun" });
});

test("validation order and other invalid inputs", () => {
  const s = resetState();
  check(register(s, req("abc", "!", "E9", "bad")).result, "INVALID", "INVALID_NOW");
  check(register(s, req("abc", "!", "E9")).result, "INVALID", "UNKNOWN_EVENT");
  check(register(s, req("abc", "!", "E1")).result, "INVALID", "INVALID_STUDENT_ID");
  check(register(s, req("24B000110", "!", "E1")).result, "INVALID", "INVALID_NAME");
  check(register(s, req("24B000110", "A", "E1")).result, "INVALID", "INVALID_NAME");
  check(register(s, req("24B000110", "Anna", "E1", "2026-02-30 10:00")).result, "INVALID", "INVALID_NOW");
  check(register(s, req("24B000110", "Anna", "E1", "2026-11-27 24:00")).result, "INVALID", "INVALID_NOW");
});

test("names with other alphabets, hyphen and apostrophe are accepted", () => {
  for (const name of ["Айгерим Нұрлан", "Anne-Marie O'Neil"]) {
    check(register(resetState(), req("24B000111", name, "E2")).result, "REGISTERED", "OK");
  }
});

test("F3 regression: punctuation-only names", () => {
  for (const name of ["--", "''", "- -"]) {
    const { result, state } = register(resetState(), req("24B000112", name, "E2"));
    check(result, "INVALID", "INVALID_NAME");
    assert.equal(event(state, "E2").registrations.length, 0);
  }
  check(register(resetState(), req("24B000112", "Anne-Marie O'Neil", "E2")).result, "REGISTERED", "OK");
});

// E1 has capacity 3 and one sample registration; two more register calls fill it.
function fullE1State() {
  let state = resetState();
  state = register(state, req("24B000101", "Aruzhan Bekova", "E1")).state;
  state = register(state, req("24B000102", "Timur Seitkali", "E1")).state;
  assert.equal(seatsLeft(event(state, "E1")), 0);
  return state;
}

test("F5 order: already registered on a full event -> ALREADY_REGISTERED", () => {
  const { result } = register(fullE1State(), req("24B000001", "Sample Student", "E1"));
  check(result, "REJECTED", "ALREADY_REGISTERED");
});

test("F5 order: after the deadline on a full event -> DEADLINE_PASSED", () => {
  const { result } = register(fullE1State(), req("24B000103", "Dana Omarova", "E1", "2026-12-05 18:00"));
  check(result, "REJECTED", "DEADLINE_PASSED");
});
