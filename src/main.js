import { SAMPLE_EVENTS } from "./data.js";

// Baseline: read-only list of events (no registration yet).
const list = document.getElementById("events");
for (const e of SAMPLE_EVENTS) {
  const li = document.createElement("li");
  li.textContent = `${e.id} · ${e.title} — capacity ${e.capacity}, registered ${e.registrations.length}, deadline ${e.deadline}`;
  list.appendChild(li);
}
