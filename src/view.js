// User-facing output. DOM is built with createElement/textContent only (never innerHTML).
import { seatsLeft } from "./registration.js";

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function row(label, value) {
  const wrap = el("div", undefined, "row");
  wrap.append(el("dt", label), el("dd", value));
  return wrap;
}

export function clear(container) {
  container.replaceChildren();
}

// Plain notice in the result panel (e.g. after reset).
export function renderNotice(container, message) {
  container.replaceChildren(el("p", message));
}

export function renderResult(container, result) {
  const list = el("dl", undefined, `result result-${result.status.toLowerCase()}`);
  list.append(
    row("Status", result.status),
    row("Reason code", result.reasonCode),
    row("Message", result.message),
    row("Seats left", result.seatsLeft === null ? "-" : String(result.seatsLeft)),
  );
  container.replaceChildren(list);
}

export function renderEvents(container, events) {
  const table = el("table");
  const head = el("tr");
  for (const h of ["Event", "Deadline", "Seats left", "Registrations"]) head.append(el("th", h));
  const thead = el("thead");
  thead.append(head);
  table.append(thead);

  const body = el("tbody");
  for (const e of events) {
    const tr = el("tr");
    tr.append(
      el("td", `${e.id} · ${e.title}`),
      el("td", e.deadline),
      el("td", `${seatsLeft(e)} of ${e.capacity}`),
    );
    const regs = el("td");
    if (e.registrations.length === 0) {
      regs.textContent = "No registrations";
    } else {
      const ul = el("ul");
      for (const r of e.registrations) ul.append(el("li", `${r.studentId} ${r.fullName}`));
      regs.append(ul);
    }
    tr.append(regs);
    body.append(tr);
  }
  table.append(body);
  container.replaceChildren(table);
}

export function renderEventOptions(select, events) {
  const options = events.map((e) => {
    const o = el("option", `${e.id} · ${e.title}`);
    o.value = e.id;
    return o;
  });
  select.replaceChildren(...options);
}
