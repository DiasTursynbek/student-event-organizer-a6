import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createAppServer } from "../scripts/serve.js";

let server;
let base;

before(async () => {
  server = createAppServer();
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((ok) => server.close(ok));
});

test("serves / and /src/main.js", async () => {
  assert.equal((await fetch(base + "/")).status, 200);
  assert.equal((await fetch(base + "/src/main.js")).status, 200);
});

test("does not expose other project files", async () => {
  for (const p of ["/.git/config", "/AGENTS.md", "/package.json", "/tests/registration.test.js"]) {
    assert.equal((await fetch(base + p)).status, 404, p);
  }
});

test("malformed percent-encoding gives 400 and the server keeps working", async () => {
  assert.equal((await fetch(base + "/%E0%A4%A")).status, 400);
  assert.equal((await fetch(base + "/")).status, 200);
});

test("security headers are present", async () => {
  for (const p of ["/", "/package.json", "/%E0%A4%A"]) {
    const res = await fetch(base + p);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff", p);
    assert.equal(
      res.headers.get("content-security-policy"),
      "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'",
      p
    );
  }
});
