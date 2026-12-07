// A page holds the session token it was handed when it loaded. Sign in anywhere else
// in the same browser and that token goes stale, so every write from the older page
// is refused — the sign-up form the operator hit, and even the logout that would have
// cleared it. The refusal has to be recognisable to the page so it can recover on its
// own, instead of leaving a dead tab behind.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { createApp } from "../server/app.mjs";

test("a stale session token is refused with a code the page can act on", async () => {
  const dir = mkdtempSync(join(tmpdir(), "km-csrf-"));
  const app = createApp({
    dbPath: join(dir, "db.sqlite"),
    secure: false,
    manualPayments: true,
  });
  app.createUser("boss@example.test", "Passw0rd!123", "创始人", "admin");
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + app.server.address().port;

  try {
    // One browser, so one cookie; two pages, so two remembered tokens.
    let cookie = "";
    const call = async (path, method = "GET", body, token) => {
      const r = await fetch(base + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(cookie ? { Cookie: cookie } : {}),
          ...(token ? { "X-CSRF-Token": token } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const set = r.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      return { status: r.status, body: await r.json().catch(() => ({})) };
    };

    // The sign-up page opens while nobody is logged in: it has no token to remember.
    const opened = await call("/api/session");
    const stale = opened.body.csrf || "";

    // The operator then signs into the admin console in another tab.
    const signedIn = await call(
      "/api/admin/login",
      "POST",
      { email: "boss@example.test", password: "Passw0rd!123" },
      stale,
    );
    assert.equal(signedIn.status, 200);

    // Back on the older page, every write is now refused — including the way out.
    for (const [path, body] of [
      [
        "/api/register",
        {
          email: "mate@example.test",
          password: "Passw0rd!123",
          name: "译员",
          role: "guide",
        },
      ],
      ["/api/logout", {}],
    ]) {
      const refused = await call(path, "POST", body, stale || undefined);
      assert.equal(refused.status, 403, path);
      assert.equal(refused.body.code, "CSRF_STALE", path);
      assert.match(refused.body.error, /会话校验失败/);
    }

    // Reading the live token is what the page does next, and the same request then goes
    // through — so the recovery the page performs actually ends the problem.
    const fresh = (await call("/api/session")).body.csrf;
    assert.ok(fresh && fresh !== stale);
    const retried = await call(
      "/api/register",
      "POST",
      {
        email: "mate@example.test",
        password: "Passw0rd!123",
        name: "译员",
        role: "guide",
      },
      fresh,
    );
    assert.equal(retried.status, 200, JSON.stringify(retried.body));
  } finally {
    app.server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the page retries a stale token once instead of showing the error", () => {
  // The recovery lives in the browser bundle, where a unit test cannot reach it, so
  // this guards the wiring: the code the server sends must be the code the page looks
  // for, and the retry must not loop on /session itself.
  const client = readFileSync(
    new URL("../src/main.jsx", import.meta.url),
    "utf8",
  );
  const server = readFileSync(
    new URL("../server/app.mjs", import.meta.url),
    "utf8",
  );
  assert.match(server, /fail\("会话校验失败，请刷新页面", 403, "CSRF_STALE"\)/);
  assert.match(client, /data\.code === "CSRF_STALE" && path !== "\/session"/);
});
