import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import express from "express";
import pg from "pg";

const scryptAsync = promisify(crypto.scrypt);
const { Pool } = pg;

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 5000);
const sessionCookieName = "da_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const protectedFiles = new Set([
  "index.html",
  "projects.html",
  "earnings.html",
  "team.html",
  "activity.html",
  "withdraw.html",
  "subscription.html",
  "profile.html",
  "settings.html",
  "support.html",
  "account.js",
  "platform.js",
  "wallet.js",
]);

const loginAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 25;

app.use(express.json({ limit: "16kb" }));

function getAllowedEmail() {
  return process.env.APP_ALLOWED_EMAIL?.trim().toLowerCase() || "";
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return raw?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
}

function isRateLimited(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_ATTEMPTS;
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt, 64);
  return `scrypt$${salt}$${Buffer.from(derived).toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const expected = Buffer.from(expectedHex, "hex");
  const derived = Buffer.from(await scryptAsync(password, salt, expected.length));
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getSessionTokenFromRequest(req) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${sessionCookieName}=`)) {
      return trimmed.slice(sessionCookieName.length + 1);
    }
  }
  return "";
}

function setSessionCookie(req, res, token) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  const secure = forwardedProto === "https" ? "; Secure" : "";
  if (token) {
    const maxAgeSeconds = Math.floor(sessionDurationMs / 1000);
    res.set(
      "Set-Cookie",
      `${sessionCookieName}=${token}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax${secure}`,
    );
  } else {
    res.set(
      "Set-Cookie",
      `${sessionCookieName}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`,
    );
  }
}

async function createSession(userId, req, res) {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + sessionDurationMs);

  await pool.query(
    "DELETE FROM user_sessions WHERE expires_at <= NOW()",
  );
  await pool.query(
    "INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [tokenHash, userId, expiresAt],
  );

  setSessionCookie(req, res, token);
}

async function getSessionUser(req) {
  const token = getSessionTokenFromRequest(req);
  const allowedEmail = getAllowedEmail();
  if (!token || !allowedEmail) return null;

  const tokenHash = hashToken(token);
  const result = await pool.query(
    `SELECT u.id, u.email
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );

  const user = result.rows[0];
  if (!user) return null;
  if (user.email.trim().toLowerCase() !== allowedEmail) return null;
  return user;
}

async function hasAnyUser() {
  const result = await pool.query("SELECT 1 FROM users LIMIT 1");
  return result.rowCount > 0;
}

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.get("/auth/status", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const [user, userExists] = await Promise.all([
      getSessionUser(req),
      hasAnyUser(),
    ]);
    res.json({
      authenticated: Boolean(user),
      allowed: Boolean(user),
      needsSetup: !userExists,
    });
  } catch (error) {
    console.error("Failed to check authentication status.", error);
    res.status(503).json({ error: "Could not verify authentication status." });
  }
});

app.post("/auth/login", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (isRateLimited(req)) {
    res.status(429).json({ error: "Too many login attempts. Please wait and try again." });
    return;
  }

  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const allowedEmail = getAllowedEmail();

  if (!email || !password) {
    res.status(400).json({ error: "Please enter both email address and password." });
    return;
  }

  if (!allowedEmail || email !== allowedEmail) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  try {
    const result = await pool.query(
      "SELECT id, email, password_hash FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [email],
    );
    const user = result.rows[0];
    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    await createSession(user.id, req, res);
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Login failed.", error);
    res.status(503).json({ error: "Could not sign in right now. Please try again." });
  }
});

app.post("/auth/setup", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (isRateLimited(req)) {
    res.status(429).json({ error: "Too many attempts. Please wait and try again." });
    return;
  }

  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const allowedEmail = getAllowedEmail();

  if (!email || !password) {
    res.status(400).json({ error: "Please enter both email address and password." });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters." });
    return;
  }

  if (!allowedEmail || email !== allowedEmail) {
    res.status(403).json({ error: "Only the authorized email can be registered." });
    return;
  }

  try {
    if (await hasAnyUser()) {
      res.status(403).json({ error: "Account is already registered. Please sign in." });
      return;
    }

    const passwordHash = await hashPassword(password);
    const inserted = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id",
      [email, passwordHash],
    );

    await createSession(inserted.rows[0].id, req, res);
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Initial account setup failed.", error);
    res.status(503).json({ error: "Could not complete account setup. Please try again." });
  }
});

app.post("/auth/logout", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const token = getSessionTokenFromRequest(req);
    if (token) {
      await pool.query("DELETE FROM user_sessions WHERE token_hash = $1", [
        hashToken(token),
      ]);
    }
  } catch (error) {
    console.error("Failed to remove session during logout.", error);
  }
  setSessionCookie(req, res, "");
  res.status(204).end();
});

app.get("/login.html", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(root, "login.html"));
});

app.get("/auth-client.js", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(root, "public", "auth-client.js"));
});

async function requireAllowedUser(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (user) {
      next();
      return;
    }
    res.redirect("/login.html");
  } catch (error) {
    console.error("Failed to verify session.", error);
    res.status(503).send("Could not verify account access. Please try again.");
  }
}

app.get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const user = await getSessionUser(req);
    if (user) {
      res.redirect("/index.html");
      return;
    }
    res.sendFile(path.join(root, "landing.html"));
  } catch (error) {
    console.error("Failed to check session on landing page.", error);
    res.sendFile(path.join(root, "landing.html"));
  }
});

app.get("/:file", requireAllowedUser, (req, res, next) => {
  const filename = path.basename(req.params.file);
  if (!protectedFiles.has(filename)) {
    next();
    return;
  }
  res.sendFile(path.join(root, filename));
});

app.use((_req, res) => {
  res.status(404).send("Not found.");
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Dashboard server listening on port ${port}.`);
});
