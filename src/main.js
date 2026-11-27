import { register, resetState } from "./registration.js";
import { renderEventOptions, renderEvents, renderNotice, renderResult } from "./view.js";

const DEFAULT_NOW = "2026-11-27 11:00";

const form = document.getElementById("register-form");
const resetButton = document.getElementById("reset");
const resultPanel = document.getElementById("result");
const eventsPanel = document.getElementById("events");
const eventSelect = document.getElementById("eventId");

let state = resetState(); // in memory only

renderEventOptions(eventSelect, state);
renderEvents(eventsPanel, state);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const request = {
    studentId: form.elements.studentId.value,
    fullName: form.elements.fullName.value,
    eventId: form.elements.eventId.value,
    now: form.elements.now.value,
  };
  const outcome = register(state, request);
  state = outcome.state;
  renderResult(resultPanel, outcome.result);
  renderEvents(eventsPanel, state);
});

resetButton.addEventListener("click", () => {
  state = resetState();
  form.elements.now.value = DEFAULT_NOW;
  renderNotice(resultPanel, "Sample data restored.");
  renderEvents(eventsPanel, state);
});
