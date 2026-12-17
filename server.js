import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clerkClient, clerkMiddleware, getAuth } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./server/middlewares/clerkProxyMiddleware.js";

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 5000);
const demoMode = process.env.APP_DEMO_MODE === "true";
const demoCookieName = "da_demo_session";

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

if (!demoMode) {
  app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());
  app.use(
    clerkMiddleware((req) => ({
      publishableKey: publishableKeyFromHost(
        getClerkProxyHost(req) ?? "",
        process.env.CLERK_PUBLISHABLE_KEY,
      ),
    })),
  );
}

app.get("/auth-config", (_req, res) => {
  if (demoMode) {
    res.set("Cache-Control", "no-store");
    res.json({ demoMode: true });
    return;
  }

  const publishableKey = process.env.CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) {
    res.status(503).json({ error: "Authentication is not configured." });
    return;
  }

  res.set("Cache-Control", "no-store");
  res.json({
    publishableKey,
    proxyUrl: process.env.VITE_CLERK_PROXY_URL || undefined,
  });
});

function hasDemoSession(req) {
  return (req.headers.cookie || "")
    .split(";")
    .some((cookie) => cookie.trim() === `${demoCookieName}=1`);
}

function setDemoSessionCookie(req, res, enabled) {
  const forwardedProtocol = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  const secure = forwardedProtocol === "https" ? "; Secure" : "";
  const value = enabled
    ? `${demoCookieName}=1; Path=/; HttpOnly; SameSite=Lax${secure}`
    : `${demoCookieName}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`;
  res.set("Set-Cookie", value);
}

app.post("/demo-login", (req, res) => {
  if (!demoMode) {
    res.status(404).end();
    return;
  }
  setDemoSessionCookie(req, res, true);
  res.status(204).end();
});

app.post("/demo-logout", (req, res) => {
  if (!demoMode) {
    res.status(404).end();
    return;
  }
  setDemoSessionCookie(req, res, false);
  res.status(204).end();
});

async function getAllowedUser(req) {
  const { userId } = getAuth(req);
  const allowedEmail = process.env.APP_ALLOWED_EMAIL?.trim().toLowerCase();
  if (!userId || !allowedEmail) return null;

  const user = await clerkClient.users.getUser(userId);
  const hasVerifiedAllowedEmail = user.emailAddresses.some(
    (address) =>
      address.emailAddress.trim().toLowerCase() === allowedEmail &&
      address.verification?.status === "verified",
  );

  return hasVerifiedAllowedEmail ? user : null;
}

function logAuthResult(route, req, allowed) {
  if (process.env.NODE_ENV !== "production") {
    console.info(
      `[auth-debug] ${route}: session=${Boolean(getAuth(req).userId)} allowed=${allowed}`,
    );
  }
}

app.get("/auth/status", async (req, res) => {
  if (demoMode) {
    const authenticated = hasDemoSession(req);
    res.set("Cache-Control", "no-store");
    res.json({ authenticated, allowed: authenticated, demoMode: true });
    return;
  }

  const { userId } = getAuth(req);
  if (!userId) {
    logAuthResult("status", req, false);
    res.json({ authenticated: false, allowed: false });
    return;
  }

  try {
    const user = await getAllowedUser(req);
    logAuthResult("status", req, Boolean(user));
    res.json({ authenticated: true, allowed: Boolean(user) });
  } catch (error) {
    console.error("Unable to verify the signed-in account with Clerk.");
    res.status(503).json({ error: "Could not verify account access." });
  }
});

app.get("/login.html", (_req, res) => {
  res.sendFile(path.join(root, "login.html"));
});

app.get("/auth-client.js", (_req, res) => {
  res.sendFile(path.join(root, "public", "auth-client.js"));
});

app.get("/auth/complete", async (req, res) => {
  if (demoMode) {
    res.redirect(hasDemoSession(req) ? "/index.html" : "/login.html");
    return;
  }

  try {
    if (!getAuth(req).userId) {
      logAuthResult("complete", req, false);
      res.redirect("/login.html");
      return;
    }
    const user = await getAllowedUser(req);
    logAuthResult("complete", req, Boolean(user));
    if (user) {
      res.redirect("/index.html");
      return;
    }
    res.redirect("/login.html?access=denied");
  } catch (error) {
    console.error("Unable to verify the signed-in account with Clerk.");
    res.status(503).send("Could not verify account access. Please try again.");
  }
});

async function requireAllowedUser(req, res, next) {
  if (demoMode) {
    if (hasDemoSession(req)) {
      next();
      return;
    }
    res.redirect("/login.html");
    return;
  }

  try {
    if (!getAuth(req).userId) {
      res.redirect("/login.html");
      return;
    }
    if (await getAllowedUser(req)) {
      next();
      return;
    }
    res.redirect("/login.html?access=denied");
  } catch (error) {
    console.error("Unable to verify the signed-in account with Clerk.");
    res.status(503).send("Could not verify account access. Please try again.");
  }
}

app.get("/", requireAllowedUser, (_req, res) => {
  res.sendFile(path.join(root, "index.html"));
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
