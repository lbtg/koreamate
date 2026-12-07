// A forgotten administrator password locks the operator out of their own platform,
// and there is no self-service reset yet, so the server-side one has to be right.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server/app.mjs";

test("resetting a password replaces it, cuts sessions and leaves a trail", async () => {
  const dir = mkdtempSync(join(tmpdir(), "km-reset-"));
  const app = createApp({
    dbPath: join(dir, "db.sqlite"),
    secure: false,
    manualPayments: true,
  });
  app.createUser("boss@example.test", "FirstPassw0rd!", "创始人", "admin");
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + app.server.address().port;

  const login = (password) =>
    fetch(base + "/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "boss@example.test", password }),
    });

  const first = await login("FirstPassw0rd!");
  assert.equal(first.status, 200);
  const cookie = first.headers.get("set-cookie").split(";")[0];
  // That session works right up to the reset.
  const before = await fetch(base + "/api/session", {
    headers: { Cookie: cookie },
  });
  assert.ok(
    (await before.json()).user,
    "session should be live before the reset",
  );

  const user = app.resetPassword("  BOSS@example.test  ", "SecondPassw0rd!");
  assert.equal(
    user.email,
    "boss@example.test",
    "email is matched case- and space-insensitively",
  );
  assert.equal(user.role, "admin");

  assert.equal(
    (await login("FirstPassw0rd!")).status,
    401,
    "old password must stop working",
  );
  assert.equal(
    (await login("SecondPassw0rd!")).status,
    200,
    "new password must work",
  );

  const after = await fetch(base + "/api/session", {
    headers: { Cookie: cookie },
  });
  assert.equal((await after.json()).user, null, "the old session must be cut");

  // The same rules as registration: a short password is refused rather than stored.
  assert.throws(
    () => app.resetPassword("boss@example.test", "short"),
    /10至128/,
  );
  assert.throws(
    () => app.resetPassword("nobody@example.test", "LongEnough1!"),
    /没有邮箱/,
  );
  // The refused attempts changed nothing.
  assert.equal((await login("SecondPassw0rd!")).status, 200);

  const trail = app.db
    .prepare("SELECT action,detail FROM audit WHERE action='password.reset'")
    .all();
  assert.equal(trail.length, 1);
  assert.equal(trail[0].detail, "boss@example.test");

  await new Promise((r) => app.server.close(r));
  rmSync(dir, { recursive: true, force: true });
});

test("a request that omits a field gets a clear refusal, not a crash", async () => {
  // node:sqlite refuses to bind undefined, so a missing field used to throw a
  // TypeError out of the query helper: a 500 and a stack trace, where the handler
  // already had a sensible "does not exist" message waiting.
  const dir = mkdtempSync(join(tmpdir(), "km-undef-"));
  const app = createApp({
    dbPath: join(dir, "db.sqlite"),
    secure: false,
    manualPayments: true,
  });
  app.createUser("boss@example.test", "FirstPassw0rd!", "创始人", "admin");
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + app.server.address().port;

  const login = await fetch(base + "/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "boss@example.test",
      password: "FirstPassw0rd!",
    }),
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const csrf = (await login.json()).csrf;

  for (const [path, body] of [
    ["/api/admin/guide", { status: "approved", reason: "x" }], // no id
    ["/api/admin/availability", { reason: "x" }], // no guideId
    ["/api/admin/role", { role: "support" }], // no id
  ]) {
    const r = await fetch(base + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
        "X-CSRF-Token": csrf,
      },
      body: JSON.stringify(body),
    });
    const j = await r.json();
    assert.equal(
      r.status,
      400,
      `${path} should refuse cleanly, got ${r.status}`,
    );
    assert.ok(
      j.error && !/服务暂时不可用/.test(j.error),
      `${path}: ${JSON.stringify(j)}`,
    );
  }

  await new Promise((r) => app.server.close(r));
  rmSync(dir, { recursive: true, force: true });
});
