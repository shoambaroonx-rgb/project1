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
  "project-bid.html",
  "messages.html",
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
  "messaging.js",
  "receipt-pdf.js",
]);

const loginAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 25;

app.use(express.json({ limit: "2mb" }));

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
      req.user = user;
      next();
      return;
    }
    if (req.path.startsWith("/api/")) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    res.redirect("/login.html");
  } catch (error) {
    console.error("Failed to verify session.", error);
    res.status(503).send("Could not verify account access. Please try again.");
  }
}

function generateFlovooSupportReply(rawMessage, ctx = {}) {
  const q = String(rawMessage || "").trim();
  const lower = q.toLowerCase();
  const isUrdu = /\b(kya|kaise|mera|meri|mere|kab|kyun|paisa|paise|nikal|bhj|bhej|masla|nahi|nhi|nh|krna|karna|kro|karo|bhai|yr|yaar|madad|batao|bata|salam|assalam|shukriya|theek|chahiye|chahie|khul|band|lock)\b/.test(lower);
  const isArabic = /[\u0600-\u06FF]/.test(q);

  const balance = ctx.availableBalance || "$9,200.00";
  const credits = Number.isFinite(ctx.creditsLeft) ? ctx.creditsLeft : 5;
  const unlocked = ctx.accessUnlocked !== false;
  const nextLock = ctx.nextLockDate || "2 Jan 2027";
  const totalPaid = ctx.totalPaid || "£1,400.00";
  const invoiceCount = Number.isFinite(ctx.invoiceCount) ? ctx.invoiceCount : 7;
  const blockReason = ctx.withdrawBlockReason || null;
  const ticketRef = "FLV-" + String(Date.now()).slice(-6);

  if (/^(hi|hello|hey|salam|assalam|aoa|good morning|good afternoon|good evening|مرحبا|السلام عليكم)[!.\s]*$/i.test(q)) {
    if (isArabic) {
      return "أهلاً بك في دعم شركاء فلوفو. كيف يمكنني مساعدتك اليوم؟ يمكنك الاستفسار عن المدفوعات، الفواتير الشهرية، عروض المشاريع، أو إعدادات الحساب.";
    }
    if (isUrdu) {
      return "Wa Alaikum Assalam! Flovoo Partner Support mein khush amdeed. Main aapki payouts, monthly billing (£200), project offers, ya account settings mein kis tarah madad kar sakta hoon?";
    }
    return "Hello and welcome to Flovoo Partner Support. How can I assist you today? I can help with payouts, monthly billing and invoices, project marketplace access, commissions, or account settings.";
  }

  if (/thank|thanks|shukriya|jazak|great|awesome|ok thanks|شكر/.test(lower)) {
    if (isArabic) {
      return "العفو! يسعدنا دائماً مساعدتك في بوابة شركاء فلوفو. إذا احتجت أي مساعدة إضافية، نحن هنا في أي وقت.";
    }
    if (isUrdu) {
      return "Aapka shukriya! Agar payouts, billing, ya projects ke hawale se koi aur sawal ho to bila jhijhak poochhein.";
    }
    return "You're very welcome! Please let me know if there is anything else I can assist you with on your Flovoo Partner account.";
  }

  if (/lock|2nd|2 date|2 tarikh|renew|auto-lock|autolock|expire|due|band/.test(lower)) {
    if (isUrdu) {
      return `Aapke Flovoo Partner Plan ka monthly cycle har mahine ki 2 tarikh ko automatically renew/lock hota hai.\n\n• Current status: ${unlocked ? `Active & Unlocked (${credits} bid credits available)` : "Locked — renewal required"}\n• Next auto-lock date: ${nextLock}\n• Monthly fee: £200.00\n\nAgar 2 tarikh ko access lock ho jaye to Billing ya Projects page se £200 renewal complete karte hi access foran unlock ho jata hai.`;
    }
    return `Flovoo Partner Access runs on a monthly cycle that automatically locks on the 2nd of every month until renewed.\n\n• Current status: ${unlocked ? `Active & Unlocked (${credits} bid credits available)` : "Locked — renewal due"}\n• Next auto-lock date: ${nextLock}\n• Monthly fee: £200.00\n\nOnce renewed, both Project Marketplace bidding and Payouts unlock immediately for the new cycle.`;
  }

  if (/withdraw|payout|payment|money|balance|fee|113|bank|card|visa|reject|pending|tirefaster|nikal|paise|paisa|سحب|دفع/.test(lower)) {
    const statusLine =
      blockReason === "payment"
        ? "Payouts are currently locked until the £200 monthly partner access is renewed."
        : blockReason === "pending"
          ? "You currently have a payout request in processing (typical ETA: 1–3 business days)."
          : blockReason === "policy"
            ? "One payout request per billing cycle has already been submitted; our finance desk reviews each request in order."
            : "Your payout access is currently open and ready for a withdrawal request.";

    if (isUrdu) {
      return `Aapke Payouts ka live summary:\n\n• Available balance: ${balance}\n• Processing fee: $113.00 per withdrawal\n• Status: ${statusLine}\n\nRequest submit karne ya purani history dekhne ke liye Payouts page (withdraw.html) par jayein. Agar kisi rejected ya delayed payout ka manual review chahiye to aapka reference ${ticketRef} note kar liya gaya hai.`;
    }
    return `Here is your current Flovoo Partner payout summary:\n\n• Available balance: ${balance}\n• Standard processing fee: $113.00 per request\n• Payout status: ${statusLine}\n\nYou can submit or track requests directly from the Payouts page. If a past request was declined, the funds are automatically returned to your available balance. Need our finance team to review a specific transaction? Share the withdrawal ID (e.g. WD-...) and I will attach it under reference ${ticketRef}.`;
  }

  if (/billing|invoice|subscription|200|£200|receipt|pdf|csv|vat|charge|refund|فواتير/.test(lower)) {
    if (isUrdu) {
      return `Aapke Billing & Invoices ka record:\n\n• Plan: Partner Project Access (£200.00 / month)\n• Total paid invoices: ${invoiceCount} (${totalPaid})\n• Access status: ${unlocked ? "Active & Unlocked" : "Locked (payment due)"}\n• Next invoice / auto-lock: ${nextLock}\n\nTamam invoices aur CSV export Billing page par available hain. Agar kisi invoice mein koi correction chahiye to invoice number batayein (Ref: ${ticketRef}).`;
    }
    return `Here is your Flovoo Partner billing overview:\n\n• Plan: Partner Project Access (£200.00 / month)\n• Paid invoices on file: ${invoiceCount} (Total paid: ${totalPaid})\n• Current status: ${unlocked ? "Active & Unlocked" : "Locked — payment due"}\n• Next billing / auto-lock date: ${nextLock}\n\nYou can download individual invoices or export your full history as CSV from the Billing page. If you noticed an issue with a specific invoice, share the invoice ID (e.g. INV-2026-1214) and we will log it under ${ticketRef}.`;
  }

  if (/project|offer|bid|marketplace|credit|client|enterprise|scale|starter|مشاريع/.test(lower)) {
    if (isUrdu) {
      return `Flovoo Partner Marketplace ki maloomat:\n\n• Current access: ${unlocked ? `Unlocked — ${credits} bid credit(s) available` : "Locked — £200 monthly access required"}\n• Tiers: Starter, Growth, Scale, aur Enterprise client offers\n\nAap Projects page par ja kar active offers filter kar sakte hain aur apne credits se directly bid submit kar sakte hain.`;
    }
    return `Here is how the Flovoo Partner Project Marketplace works:\n\n• Current access: ${unlocked ? `Unlocked (${credits} bid credit(s) remaining this cycle)` : "Locked — requires active £200 monthly partner access"}\n• Available tiers: Starter, Growth, Scale, and Enterprise client offers\n\nVisit the Projects page to filter active opportunities by tier or budget and submit your partner bid directly.`;
  }

  if (/commission|earning|ledger|revenue|income|settlement|عمول/.test(lower)) {
    return `Your partner commissions and project delivery settlements are tracked in real time on the Earnings page. You can filter by source (such as TireFaster commissions or project milestones), check settled vs. available balances (${balance} currently available), and export a CSV statement for your accounting records.`;
  }

  if (/team|member|invite|role|permission|staff|user/.test(lower)) {
    return `You can manage partner team members, assign roles (Owner, Delivery Lead, Engineer, Finance, or Read-only Auditor), and send new invitations from the Team page. Finance roles can view Billing and Payouts, while Engineers have access scoped to Projects.`;
  }

  if (/password|login|sign in|email|profile|account|security|2fa|kyc|settings|حساب/.test(lower)) {
    if (isUrdu) {
      return `Account aur security guidance:\n\n• Personal aur company details (VAT, address, contact) aap Profile page se update kar sakte hain.\n• Notification aur security preferences Settings page mein hain.\n• Dashboard sirf aapke authorized email account se protected hai. Password reset ya email change ke liye reference ${ticketRef} ke saath admin support se rabta karein.`;
    }
    return `For account and security management:\n\n• Update company details, VAT number, and contact info on the Profile page.\n• Manage notification and security preferences on the Settings page.\n• Dashboard access is strictly restricted to your authorized partner email.\n\nIf you need a credential update or security review, I have logged reference ${ticketRef} for our partner security desk.`;
  }

  if (/human|agent|specialist|escalat|call|phone|urgent|complaint|manager/.test(lower)) {
    return `I have logged a priority escalation ticket (${ticketRef}) for the Flovoo Partner Support specialist team. Business hours are Monday–Friday, 09:00–18:00 (UK), and priority partner escalations are reviewed within 4 business hours. Please share any relevant invoice or withdrawal ID here so our specialist has full context right away.`;
  }

  if (isUrdu) {
    return `Shukriya! Maine aapka message note kar liya hai (Ref: ${ticketRef}). Main aapko in cheezon mein foran madad de sakta hoon:\n\n• Payouts & balance (${balance})\n• Monthly billing & invoices (${totalPaid} paid · next auto-lock ${nextLock})\n• Project marketplace offers (${unlocked ? `${credits} credits active` : "renewal required"})\n• Profile, Team, ya Account security\n\nBarah-e-karam apna specific sawal ya invoice/withdrawal ID batayein taake main exact solution de sakoon.`;
  }

  return `Thank you for contacting Flovoo Partner Support (Ref: ${ticketRef}). I can assist you right away with:\n\n• Payouts & available balance (${balance})\n• Monthly billing, invoices (${invoiceCount} paid, ${totalPaid} total), and the 2nd-of-month auto-lock (${nextLock})\n• Project Marketplace offers & bid credits (${unlocked ? `${credits} active` : "locked"})\n• Profile, Team roles, and Account security\n\nCould you share a bit more detail — such as an invoice number, withdrawal ID, or the page you're working on — so I can give you an exact answer?`;
}

async function generateOpenAiSupportReply(history, ctx = {}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const systemPrompt = [
    "You are Flovoo Partner Support, the official AI support specialist for the Flovoo Partner Portal.",
    "Be concise, warm, accurate, and professional. Reply in the same language the partner writes in (English, Roman Urdu, or Arabic).",
    "Live partner account snapshot:",
    `- Available balance: ${ctx.availableBalance || "$9,200.00"}`,
    `- Monthly access (£200/mo): ${ctx.accessUnlocked !== false ? "Active & Unlocked" : "Locked (payment due)"}`,
    `- Active bid credits: ${Number.isFinite(ctx.creditsLeft) ? ctx.creditsLeft : 5}`,
    `- Next auto-lock date (2nd of each month): ${ctx.nextLockDate || "2 Jan 2027"}`,
    `- Paid invoices: ${Number.isFinite(ctx.invoiceCount) ? ctx.invoiceCount : 7} (Total paid: ${ctx.totalPaid || "£1,400.00"})`,
    `- Withdrawal block reason: ${ctx.withdrawBlockReason || "none"}`,
    "Never invent fake transactions, never claim you moved real money, and never ask for passwords or card numbers.",
  ].join("\n");

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-12).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content,
    })),
  ];

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-6.1-sol",
      messages,
      max_tokens: 450,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API returned ${response.status}`);
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

app.get("/api/support-chat", requireAllowedUser, async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const result = await pool.query(
      `SELECT id, role, content, created_at
       FROM support_messages
       WHERE user_id = $1
       ORDER BY created_at ASC, id ASC
       LIMIT 60`,
      [req.user.id],
    );
    res.json({ messages: result.rows });
  } catch (error) {
    console.error("Failed to load support chat history.", error);
    res.status(503).json({ error: "Could not load support messages." });
  }
});

app.delete("/api/support-chat", requireAllowedUser, async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    await pool.query("DELETE FROM support_messages WHERE user_id = $1", [
      req.user.id,
    ]);
    res.status(204).end();
  } catch (error) {
    console.error("Failed to clear support chat history.", error);
    res.status(503).json({ error: "Could not clear support messages." });
  }
});

app.post("/api/support-chat", requireAllowedUser, async (req, res) => {
  res.set("Cache-Control", "no-store");
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const context = req.body?.context && typeof req.body.context === "object" ? req.body.context : {};

  if (!message) {
    res.status(400).json({ error: "Please enter a message." });
    return;
  }
  if (message.length > 1000) {
    res.status(400).json({ error: "Message is too long (max 1000 characters)." });
    return;
  }

  try {
    await pool.query(
      "INSERT INTO support_messages (user_id, role, content) VALUES ($1, $2, $3)",
      [req.user.id, "user", message],
    );

    const historyRes = await pool.query(
      `SELECT role, content
       FROM support_messages
       WHERE user_id = $1
       ORDER BY created_at DESC, id DESC
       LIMIT 12`,
      [req.user.id],
    );
    const history = historyRes.rows.reverse();

    let reply = null;
    let mode = "assistant";
    if (process.env.OPENAI_API_KEY) {
      try {
        reply = await generateOpenAiSupportReply(history, context);
        if (reply) mode = "openai";
      } catch (aiError) {
        console.error("OpenAI support reply failed, using built-in assistant.", aiError);
      }
    }

    if (!reply) {
      reply = generateFlovooSupportReply(message, context);
    }

    const saved = await pool.query(
      "INSERT INTO support_messages (user_id, role, content) VALUES ($1, $2, $3) RETURNING id, created_at",
      [req.user.id, "assistant", reply],
    );

    res.status(200).json({
      id: saved.rows[0].id,
      reply,
      createdAt: saved.rows[0].created_at,
      mode,
    });
  } catch (error) {
    console.error("Support chat failed.", error);
    res.status(503).json({ error: "Support assistant is temporarily unavailable. Please try again." });
  }
});

const SYNCED_STATE_KEYS = new Set([
  "da_profile",
  "da_profile_ver",
  "da_subscriptions",
  "da_subscriptions_ver",
  "da_settings",
  "da_withdrawals",
  "da_paid_payouts",
  "da_withdraw_locked",
  "da_month_credits",
  "da_project_decisions",
  "da_client_threads_v4",
  "da_project_bids_v1",
  "da_team",
  "da_activity",
  "da_notifications",
  "da_notif_read_at",
  "da_action_log",
]);

app.get("/api/state", requireAllowedUser, async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const result = await pool.query(
      "SELECT state_key, state_value FROM partner_state WHERE user_id = $1",
      [req.user.id],
    );
    const state = {};
    for (const row of result.rows) {
      if (SYNCED_STATE_KEYS.has(row.state_key)) {
        state[row.state_key] = row.state_value;
      }
    }
    res.json({ state });
  } catch (error) {
    console.error("Failed to load synced partner state.", error);
    res.status(503).json({ error: "Could not load partner state." });
  }
});

app.put("/api/state", requireAllowedUser, async (req, res) => {
  res.set("Cache-Control", "no-store");
  const entries = req.body?.entries;
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) {
    res.status(400).json({ error: "Invalid state payload." });
    return;
  }

  const keys = Object.keys(entries).filter((k) => SYNCED_STATE_KEYS.has(k));
  if (keys.length === 0) {
    res.json({ saved: 0 });
    return;
  }

  try {
    for (const key of keys) {
      const value = entries[key];
      if (value === null) {
        await pool.query(
          "DELETE FROM partner_state WHERE user_id = $1 AND state_key = $2",
          [req.user.id, key],
        );
      } else {
        await pool.query(
          `INSERT INTO partner_state (user_id, state_key, state_value, updated_at)
           VALUES ($1, $2, $3::jsonb, NOW())
           ON CONFLICT (user_id, state_key)
           DO UPDATE SET state_value = EXCLUDED.state_value, updated_at = NOW()`,
          [req.user.id, key, JSON.stringify(value)],
        );
      }
    }
    res.json({ saved: keys.length });
  } catch (error) {
    console.error("Failed to save synced partner state.", error);
    res.status(503).json({ error: "Could not save partner state." });
  }
});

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
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(root, filename));
});

app.use((_req, res) => {
  res.status(404).send("Not found.");
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Dashboard server listening on port ${port}.`);
});
