const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
test(
  "Vitrine, isolamento dos pedidos e validade dos links",
  { timeout: 15000 },
  async (t) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "versatil-test-"));
    const app = spawn(process.execPath, ["server.cjs"], {
      env: {
        ...process.env,
        HOST: "127.0.0.1",
        PORT: "0",
        PUBLIC_BASE_URL: "",
        ORDER_STORAGE_DIR: dir,
        ORDER_RETENTION_DAYS: "7",
      },
    });
    t.after(async () => {
      app.kill();
      await fs.rm(dir, { recursive: true, force: true });
    });
    const [line] = await once(app.stdout, "data");
    const origin =
      "http://127.0.0.1:" + String(line).match(/localhost:(\d+)/)[1];
    const html = await (await fetch(origin)).text();
    assert.match(html, /id="checkout"/);
    const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)];
    assert.ok(files.length > 15);
    for (const [, file] of files)
      assert.equal(
        (await fetch(new URL(file, origin), { method: "HEAD" })).status,
        200,
        file,
      );
    for (const f of [
      "/server.cjs",
      "/.env",
      "/data/pedidos",
      "/server/index.cjs",
    ])
      assert.equal((await fetch(origin + f)).status, 404);
    const post = (body) =>
      fetch(origin + "/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body,
      });
    assert.equal((await post("inválido")).status, 400);
    const body = "%PDF-1.3\n%%EOF";
    const result = await (await post(body)).json();
    const url = new URL(result.url);
    assert.equal(result.public, false);
    assert.equal(await (await fetch(origin + url.pathname)).text(), body);
    await fs.utimes(path.join(dir, path.basename(url.pathname)), 0, 0);
    assert.equal((await fetch(origin + url.pathname)).status, 410);
  },
);
