"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = path.resolve(__dirname, "..");
const servePublic = require("./static.cjs");
const STORAGE = path.resolve(
  process.env.ORDER_STORAGE_DIR || path.join(ROOT, "data", "pedidos"),
);
const BASE = process.env.PUBLIC_BASE_URL?.replace(/\/$/, "");
if (BASE && (!/^https:\/\//.test(BASE) || new URL(BASE).pathname !== "/"))
  throw Error("PUBLIC_BASE_URL deve ser a origem HTTPS pública, sem caminho.");
const DAYS = Number(process.env.ORDER_RETENTION_DAYS || 7);
if (!Number.isFinite(DAYS) || DAYS < 1)
  throw Error("ORDER_RETENTION_DAYS inválido.");
const MAX = 4 * 1024 * 1024;
const LIMIT = 512 * 1024 * 1024;
const hits = new Map();
let storing = false;
async function clean() {
  await fs.mkdir(STORAGE, { recursive: true });
  const files = await fs.readdir(STORAGE);
  let total = 0;
  for (const name of files) {
    if (!/^[a-f0-9]{48}\.pdf$/.test(name)) continue;
    const file = path.join(STORAGE, name),
      stat = await fs.stat(file).catch(() => null);
    if (!stat) continue;
    if (Date.now() - stat.mtimeMs > DAYS * 86400000)
      await fs.unlink(file).catch(() => {});
    else total += stat.size;
  }
  return total;
}
function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  res.end(body);
}
function json(res, status, obj) {
  send(res, status, JSON.stringify(obj), {
    "Content-Type": "application/json; charset=utf-8",
  });
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const photo = url.pathname.match(/^\/api\/catalogo\/foto\/(1[0-8]|[1-9])$/);
    if (req.method === "GET" && photo)
      return await require("./catalog.cjs").photo(res, photo[1]);
    if (req.method === "GET" && url.pathname === "/api/catalogo.js")
      return await require("./catalog.cjs")(res);
    if (url.pathname.startsWith("/api/account/"))
      return await require("./accounts.cjs")(req, res, url.pathname.slice(13));
    if (
      ["GET", "HEAD"].includes(req.method) &&
      (await servePublic(req, res, url.pathname))
    )
      return;
    if (req.method === "GET" && url.pathname === "/health")
      return json(res, 200, { ok: true });
    if (req.method === "POST" && url.pathname === "/api/pedidos") {
      const localOrigin = "http://" + req.headers.host;
      if (req.headers.origin && req.headers.origin !== (BASE || localOrigin))
        return json(res, 403, { error: "Origem não autorizada." });
      if (req.headers["content-type"]?.split(";")[0] !== "application/pdf")
        return json(res, 415, { error: "Envie um PDF." });
      const key = req.socket.remoteAddress;
      const now = Date.now(),
        history = (hits.get(key) || []).filter((t) => now - t < 600000);
      if (history.length >= 15)
        return json(res, 429, {
          error: "Aguarde alguns minutos antes de gerar outro pedido.",
        });
      hits.set(key, [...history, now]);
      if (Number(req.headers["content-length"]) > MAX)
        return json(res, 413, { error: "O resumo excede o limite de 4 MB." });
      let length = 0;
      const chunks = [];
      for await (const chunk of req) {
        length += chunk.length;
        if (length > MAX) {
          json(res, 413, { error: "O resumo excede o limite de 4 MB." });
          return;
        }
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);
      if (
        buffer.subarray(0, 5).toString() !== "%PDF-" ||
        !buffer.subarray(-1024).includes(Buffer.from("%%EOF"))
      )
        return json(res, 400, { error: "PDF inválido." });
      if (storing)
        return json(res, 503, {
          error: "Aguarde um instante e tente novamente.",
        });
      storing = true;
      try {
        if ((await clean()) + buffer.length > LIMIT)
          return json(res, 507, {
            error: "Armazenamento temporariamente indisponível.",
          });
        const token = crypto.randomBytes(24).toString("hex");
        await fs.writeFile(path.join(STORAGE, token + ".pdf"), buffer, {
          flag: "wx",
        });
        // Never build a public URL from proxy headers supplied by a visitor.
        return json(res, 201, {
          url:
            (BASE || "http://localhost:" + server.address().port) +
            "/pedidos/" +
            token +
            ".pdf",
          public: !!BASE,
          expiresAt: new Date(now + DAYS * 86400000).toISOString(),
        });
      } finally {
        storing = false;
      }
    }
    if (
      (req.method === "GET" || req.method === "HEAD") &&
      /^\/pedidos\/[a-f0-9]{48}\.pdf$/.test(url.pathname)
    ) {
      const token = url.pathname.split("/").pop(),
        file = path.join(STORAGE, token);
      const stat = await fs.stat(file).catch(() => null);
      if (!stat)
        return send(res, 404, "Pedido não encontrado ou link expirado.", {
          "Content-Type": "text/plain; charset=utf-8",
        });
      if (Date.now() - stat.mtimeMs > DAYS * 86400000) {
        await fs.unlink(file).catch(() => {});
        return send(res, 410, "Este link expirou.", {
          "Content-Type": "text/plain; charset=utf-8",
        });
      }
      const content = req.method === "HEAD" ? null : await fs.readFile(file);
      return send(res, 200, content, {
        "Content-Type": "application/pdf",
        "Content-Length": stat.size,
        "Content-Disposition": 'inline; filename="Pedido-Versatil.pdf"',
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "Referrer-Policy": "no-referrer",
      });
    }
    return send(res, 404, "Não encontrado.", {
      "Content-Type": "text/plain; charset=utf-8",
    });
  } catch (err) {
    console.error("Falha no serviço de pedidos:", err.code || err.message);
    if (!res.headersSent)
      json(res, 500, {
        error: "Não foi possível salvar o pedido. Tente novamente.",
      });
    else res.end();
  }
});
server.requestTimeout = 30000;
server.headersTimeout = 15000;
server.listen(PORT, HOST, () =>
  console.log(
    "Versátil disponível em http://localhost:" +
      server.address().port +
      (BASE
        ? " | Links públicos: " + BASE
        : " | Demonstração local: configure PUBLIC_BASE_URL ao publicar."),
  ),
);
const timer = setInterval(() => {
  for (const [ip, list] of hits)
    if (list.every((t) => Date.now() - t > 600000)) hits.delete(ip);
  if (!storing) clean().catch(console.error);
}, 3600000);
timer.unref();
