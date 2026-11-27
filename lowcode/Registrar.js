export default {
	// Fictional sample data — identical to the code-based src/data.js
	sample: [
		{ id: "E1", title: "AI Club Workshop", capacity: 3, deadline: "2026-12-05 18:00", registrations: [{ studentId: "24B000001", fullName: "Sample Student" }] },
		{ id: "E2", title: "Career Fair Prep", capacity: 50, deadline: "2026-11-27 12:00", registrations: [] },
		{ id: "E3", title: "Hackathon Briefing", capacity: 30, deadline: "2026-11-20 18:00", registrations: [] }
	],
	messages: {
		OK: "You are registered for this event.",
		EVENT_FULL: "Sorry, this event is full. No seats are left.",
		DEADLINE_PASSED: "Sorry, the registration deadline for this event has passed.",
		ALREADY_REGISTERED: "This student ID is already registered for this event.",
		INVALID_NOW: "The current date and time must look like \"YYYY-MM-DD HH:MM\", for example 2026-11-27 11:00.",
		UNKNOWN_EVENT: "This event does not exist. Please choose one of the listed events.",
		INVALID_STUDENT_ID: "The student ID must be two digits, one capital letter and six digits, for example 24B031234.",
		INVALID_NAME: "The full name must be 2 to 40 characters and may contain only letters, spaces, hyphens and apostrophes."
	},
	text (v) { return v === undefined || v === null ? "" : String(v).trim(); },
	seatsLeft (e) { return e.capacity - e.registrations.length; },
	isValidDateTime (v) {
		const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(v);
		if (!m) return false;
		const [y, mo, d, h, mi] = m.slice(1).map(Number);
		if (mo < 1 || mo > 12 || h > 23 || mi > 59) return false;
		const dt = new Date(Date.UTC(y, mo - 1, d));
		return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
	},
	// Same order as the contract: INVALID_NOW, UNKNOWN_EVENT, INVALID_STUDENT_ID, INVALID_NAME
	validate (req, events) {
		if (!this.isValidDateTime(this.text(req.now))) return "INVALID_NOW";
		if (!events.some(e => e.id === this.text(req.eventId))) return "UNKNOWN_EVENT";
		if (!/^\d{2}[A-Z]\d{6}$/.test(this.text(req.studentId))) return "INVALID_STUDENT_ID";
		const name = this.text(req.fullName);
		if (name.length < 2 || name.length > 40 || !/^[\p{L} '-]+$/u.test(name) || !/\p{L}/u.test(name)) return "INVALID_NAME"; // F3: at least one letter
		return null;
	},
	// Pure decision: returns { result, state } and never mutates the given state
	decide (state, req) {
		const event = state.find(e => e.id === this.text(req.eventId));
		const out = (status, code, s = state) => ({ result: { status, reasonCode: code, message: this.messages[code], seatsLeft: event ? this.seatsLeft(event) : null }, state: s });
		const bad = this.validate(req, state);
		if (bad) return out("INVALID", bad);
		const id = this.text(req.studentId), name = this.text(req.fullName), now = this.text(req.now);
		if (now >= event.deadline) return out("REJECTED", "DEADLINE_PASSED");
		if (event.registrations.some(r => r.studentId === id)) return out("REJECTED", "ALREADY_REGISTERED");
		if (this.seatsLeft(event) <= 0) return out("REJECTED", "EVENT_FULL");
		const updated = { ...event, registrations: [...event.registrations, { studentId: id, fullName: name }] };
		const newState = state.map(e => (e.id === event.id ? updated : e));
		return { result: { status: "REGISTERED", reasonCode: "OK", message: this.messages.OK, seatsLeft: this.seatsLeft(updated) }, state: newState };
	},
	current () { return appsmith.store.a6_events || this.sample; },
	async register () {
		const req = { studentId: StudentIdInput.text, fullName: NameInput.text, eventId: EventSelect.selectedOptionValue, now: NowInput.text };
		const before = this.current();
		const { result, state } = this.decide(before, req);
		if (state !== before) await storeValue("a6_events", state);
		await storeValue("a6_result", result);
		return result;
	},
	async reset () {
		await storeValue("a6_events", JSON.parse(JSON.stringify(this.sample)));
		await storeValue("a6_result", { status: "", reasonCode: "", message: "Sample data restored.", seatsLeft: null });
	}
}
