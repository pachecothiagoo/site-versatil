"use strict";
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs"),
  path = require("node:path");
const crypto = require("node:crypto");
const derive = require("node:util").promisify(crypto.scrypt);
const lifetime = 30 * 86400,
  attempts = new Map();
let database;
function db() {
  if (database) return database;
  const folder =
    process.env.ACCOUNT_STORAGE_DIR || path.join(__dirname, "../data/accounts");
  fs.mkdirSync(folder, { recursive: true });
  database = new DatabaseSync(path.join(folder, "accounts.sqlite"));
  database.exec(
    "CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, identity TEXT UNIQUE, email TEXT, salt TEXT, hash TEXT); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, account INTEGER, expires INTEGER)",
  );
  return database;
}
const digest = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");
function config(useStoreProject = !!process.env.VERCEL) {
  if (useStoreProject && !process.env.FIREBASE_PROJECT_ID && !process.env.FIREBASE_API_KEY && !process.env.FIREBASE_AUTH_DOMAIN) {
    return {
      apiKey: "AIzaSyC9y73bEnje2AGVRkzsd8-EUEsn3fs1fag",
      authDomain: "versatil-loja-pacheco.firebaseapp.com",
      projectId: "versatil-loja-pacheco",
    };
  }
  return {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
  };
}
module.exports = async function account(req, res, route) {
  const send = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  if (req.method === "GET" && route === "catalog-config") return send(200, config(true));
  const cookie =
    req.headers.cookie?.match(
      /(?:^|; )versatil_session=([a-f0-9]{64})(?:;|$)/,
    )?.[1] || "";
  const secure =
    process.env.PUBLIC_BASE_URL?.startsWith("https://") || req.socket.encrypted;
  const setCookie = (value, age) =>
    res.setHeader(
      "Set-Cookie",
      "versatil_session=" +
        value +
        "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
        age +
        (secure ? "; Secure" : ""),
    );
  if (req.method === "GET" && route === "session") {
    const user =
      !process.env.VERCEL &&
      cookie &&
      db()
        .prepare(
          "SELECT email FROM accounts JOIN sessions ON accounts.id=sessions.account WHERE token=? AND expires>?",
        )
        .get(digest(cookie), Date.now());
    const settings = config(),
      ready = Object.values(settings).every(Boolean);
    return send(200, {
      cloud: !!process.env.VERCEL,
      email: user?.email || null,
      config: ready ? settings : null,
      providers: ready
        ? (process.env.LOGIN_PROVIDERS ?? (settings.projectId === "versatil-loja-pacheco" ? "google" : "")).split(",").map((x) => x.trim())
        : [],
    });
  }
  if (
    req.method !== "POST" ||
    !["login", "register", "logout", "social"].includes(route)
  )
    return send(404, {});
  if (
    req.headers.origin !==
      (process.env.PUBLIC_BASE_URL?.replace(/\/$/, "") ||
        "http://" + req.headers.host) ||
    req.headers["content-type"] !== "application/json"
  )
    return send(403, { error: "Origem inválida." });
  const clear = () =>
    db()
      .prepare("DELETE FROM sessions WHERE token=? OR expires<=?")
      .run(digest(cookie), Date.now());
  if (route === "logout") {
    clear();
    setCookie("", 0);
    return send(200, {});
  }
  const ip = req.socket.remoteAddress,
    now = Date.now();
  for (const [k, v] of attempts) if (v.until < now) attempts.delete(k);
  const budget = attempts.get(ip) || { count: 0, until: now + 600000 };
  attempts.set(ip, budget);
  if (++budget.count > 40)
    return send(429, {
      error: "Aguarde alguns minutos para tentar novamente.",
    });
  let chunks = [],
    size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16384) return send(413, {});
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks));
    if (!input || typeof input !== "object") throw Error();
  } catch {
    return send(400, { error: "Dados inválidos." });
  }
  let id, email;
  if (route === "social") {
    const cfg = config();
    if (!cfg.apiKey) return send(503, { error: "Login social indisponível." });
    const lookup = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(cfg.apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: input.token }),
        signal: AbortSignal.timeout(10000),
      },
    );
    const result = await lookup.json(),
      user = result.users?.[0];
    if (!lookup.ok || !user?.emailVerified || user.disabled)
      return send(401, { error: "Não foi possível confirmar a conta." });
    const identity = "firebase:" + user.localId;
    email = user.email;
    db()
      .prepare(
        "INSERT INTO accounts(identity,email) VALUES(?,?) ON CONFLICT(identity) DO UPDATE SET email=excluded.email",
      )
      .run(identity, email);
    id = db()
      .prepare("SELECT id FROM accounts WHERE identity=?")
      .get(identity).id;
  } else {
    email = String(input.email || "")
      .trim()
      .toLowerCase();
    const password = input.password;
    if (
      !/^\S+@\S+\.\S+$/.test(email) ||
      email.length > 254 ||
      typeof password !== "string" ||
      password.length > 256 ||
      !password.length
    )
      return send(400, { error: "Confira o e-mail e a senha." });
    const identity = "local:" + email,
      stored = db()
        .prepare("SELECT * FROM accounts WHERE identity=?")
        .get(identity);
    if (route === "register" && password.length < 10)
      return send(400, { error: "Use pelo menos 10 caracteres na senha." });
    const salt =
      route === "login" && stored
        ? stored.salt
        : crypto.randomBytes(16).toString("hex");
    const hash = await derive(password, salt, 64);
    if (route === "register") {
      const row = db()
        .prepare(
          "INSERT OR IGNORE INTO accounts(identity,email,salt,hash) VALUES(?,?,?,?)",
        )
        .run(identity, email, salt, hash.toString("hex"));
      if (!row.changes)
        return send(409, {
          error: "Não foi possível cadastrar esse e-mail. Tente entrar.",
        });
      id = row.lastInsertRowid;
    } else {
      if (
        !stored ||
        !crypto.timingSafeEqual(hash, Buffer.from(stored.hash, "hex"))
      )
        return send(401, { error: "E-mail ou senha incorretos." });
      id = stored.id;
    }
  }
  clear();
  const token = crypto.randomBytes(32).toString("hex");
  db()
    .prepare("INSERT INTO sessions VALUES(?,?,?)")
    .run(digest(token), id, Date.now() + lifetime * 1000);
  setCookie(token, lifetime);
  send(200, { email });
};
