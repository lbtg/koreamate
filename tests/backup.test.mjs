// The backup script is the last line of defence for every customer record, order
// and message on the platform, so the thing that must never break is this: once the
// local copy is written, nothing that happens afterwards may take it away. An
// off-site upload that fails — no credentials, wrong key, tool not installed — has
// to be reported and survived, never allowed to abort the run that already
// succeeded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  chmodSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server/app.mjs";

const SCRIPT = new URL("../deploy/backup-db.sh", import.meta.url).pathname;
const hasSqlite3 = spawnSync("sqlite3", ["--version"]).status === 0;

test(
  "the backup survives every way the off-site copy can fail",
  { skip: hasSqlite3 ? false : "sqlite3 CLI not installed" },
  async (t) => {
    const root = mkdtempSync(join(tmpdir(), "km-backup-"));
    const dbPath = join(root, "platform.sqlite");
    const app = createApp({ dbPath, secure: false, manualPayments: true });
    app.createUser("boss@example.test", "Passw0rd!123", "创始人", "admin");
    app.server.close();

    // Stand-ins for ossutil, so the paths can be exercised without a cloud account.
    const bin = join(root, "bin");
    mkdirSync(bin);
    const fake = (name, body) => {
      const p = join(bin, name);
      writeFileSync(p, `#!/usr/bin/env bash\n${body}\n`);
      chmodSync(p, 0o755);
      return p;
    };
    const ok = fake(
      "ossutil-ok",
      'echo "$*" >> "$OSSLOG"\necho "OK num: 1(upload 1 files)."',
    );
    const bad = fake(
      "ossutil-bad",
      'echo "Error: StatusCode=403, ErrorCode=InvalidAccessKeyId" >&2\nexit 1',
    );

    const callLog = join(root, "calls.txt");
    let n = 0;
    const run = (ossutil, target) => {
      const out = join(root, "out" + ++n);
      const conf = join(root, `conf${n}.env`);
      writeFileSync(conf, target ? `OSS_TARGET=${target}\n` : "");
      const r = spawnSync("bash", [SCRIPT], {
        env: {
          ...process.env,
          KOREAMATE_DB: dbPath,
          KOREAMATE_BACKUP_DIR: out,
          KOREAMATE_BACKUP_CONF: conf,
          OSSUTIL: ossutil,
          OSSLOG: callLog,
        },
        encoding: "utf8",
      });
      const files = readdirSync(out).filter((f) => f.endsWith(".sqlite.gz"));
      // The whole point: whatever happened to the upload, the local copy must open.
      let restores = false;
      if (files.length) {
        const gz = join(out, files[files.length - 1]);
        const plain = join(out, "restored.sqlite");
        execFileSync("bash", ["-c", `gunzip -c '${gz}' > '${plain}'`]);
        restores =
          execFileSync("sqlite3", [plain, "PRAGMA integrity_check;"], {
            encoding: "utf8",
          }).trim() === "ok" &&
          execFileSync("sqlite3", [plain, "SELECT email FROM users;"], {
            encoding: "utf8",
          }).includes("boss@example.test");
      }
      return {
        code: r.status,
        files,
        restores,
        log: readFileSync(join(out, "backup.log"), "utf8"),
      };
    };

    await t.test("no off-site copy configured: unchanged behaviour", () => {
      const r = run(ok, "");
      assert.equal(r.code, 0);
      assert.ok(r.restores);
      assert.match(r.log, /SKIP off-site copy not configured/);
    });

    await t.test("upload tool missing: reported, backup intact", () => {
      const r = run("/nonexistent-ossutil", "oss://b/k");
      assert.equal(r.code, 2);
      assert.ok(r.restores, "the local backup must survive a failed upload");
      assert.match(r.log, /FAIL off-site copy.*not installed/);
    });

    await t.test(
      "upload succeeds: the file goes to the configured target",
      () => {
        const r = run(ok, "oss://kilomate-backup/koreamate");
        assert.equal(r.code, 0);
        assert.ok(r.restores);
        assert.match(
          r.log,
          /OSS platform-.*\.sqlite\.gz -> oss:\/\/kilomate-backup\/koreamate\//,
        );
        const call = readFileSync(callLog, "utf8").trim().split("\n").pop();
        assert.match(
          call,
          /^cp \S+\.sqlite\.gz oss:\/\/kilomate-backup\/koreamate\/platform-.*\.sqlite\.gz$/,
        );
      },
    );

    await t.test(
      "credentials rejected: the reason is kept, backup intact",
      () => {
        const r = run(bad, "oss://b/k");
        assert.equal(r.code, 2);
        assert.ok(
          r.restores,
          "the local backup must survive a rejected upload",
        );
        assert.match(r.log, /FAIL off-site copy.*InvalidAccessKeyId/);
      },
    );

    await t.test("two runs in the same second both keep their backup", () => {
      const out = join(root, "same-second");
      const env = {
        ...process.env,
        KOREAMATE_DB: dbPath,
        KOREAMATE_BACKUP_DIR: out,
        KOREAMATE_BACKUP_CONF: "/dev/null",
      };
      const a = spawnSync("bash", [SCRIPT], { env, encoding: "utf8" });
      const b = spawnSync("bash", [SCRIPT], { env, encoding: "utf8" });
      assert.equal(a.status, 0, a.stderr);
      assert.equal(b.status, 0, b.stderr);
      assert.equal(
        readdirSync(out).filter((f) => f.endsWith(".sqlite.gz")).length,
        2,
      );
    });
  },
);
