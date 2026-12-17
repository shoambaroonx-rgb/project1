const SYNCED_KEYS = new Set([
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

function injectFlovooFavicon() {
  if (document.querySelector('link[rel="icon"]')) return;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#4d6bfb"/><stop offset="100%" stop-color="#7c6eff"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#g)"/><path d="M8 23L16 8L24 23H19L16 17L13 23H8Z" fill="#fff"/></svg>';
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = "data:image/svg+xml," + encodeURIComponent(svg);
  document.head.appendChild(link);
}

async function fetchAuthStatus() {
  const response = await fetch("/auth/status", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Could not verify sign-in status.");
  }
  return response.json();
}

function showError(message) {
  const errorBox = document.querySelector("#auth-error");
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function hideError() {
  const errorBox = document.querySelector("#auth-error");
  if (!errorBox) return;
  errorBox.hidden = true;
  errorBox.textContent = "";
}

function safeParseJson(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function stringifyForStorage(val) {
  return typeof val === "string" ? val : JSON.stringify(val);
}

async function initPostgresStateSync() {
  if (window.__daStateSyncInstalled) return;
  window.__daStateSyncInstalled = true;

  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;
  const pending = {};
  let timer = null;
  let suppressHook = false;

  async function flushPending(useKeepalive = false) {
    const keys = Object.keys(pending);
    if (keys.length === 0) return;
    const entries = {};
    for (const k of keys) {
      entries[k] = pending[k];
      delete pending[k];
    }
    try {
      await fetch("/api/state", {
        method: "PUT",
        credentials: "same-origin",
        keepalive: useKeepalive,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });
    } catch {
      // Non-fatal; localStorage still holds the user's latest write
    }
  }

  function scheduleFlush() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      flushPending(false);
    }, 250);
  }

  Storage.prototype.setItem = function patchedSetItem(key, value) {
    origSetItem.call(this, key, value);
    if (!suppressHook && this === window.localStorage && SYNCED_KEYS.has(key)) {
      pending[key] = safeParseJson(String(value));
      scheduleFlush();
      window.dispatchEvent(new CustomEvent("da:state-local-change", { detail: { key } }));
    }
  };

  Storage.prototype.removeItem = function patchedRemoveItem(key) {
    origRemoveItem.call(this, key);
    if (!suppressHook && this === window.localStorage && SYNCED_KEYS.has(key)) {
      pending[key] = null;
      scheduleFlush();
      window.dispatchEvent(new CustomEvent("da:state-local-change", { detail: { key } }));
    }
  };

  window.addEventListener("pagehide", () => {
    flushPending(true);
  });

  // Initial zero-data-loss two-way sync with PostgreSQL
  try {
    const res = await fetch("/api/state", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    const remote = data && data.state && typeof data.state === "object" ? data.state : {};

    const toUpload = {};
    let pulledFromRemote = false;

    suppressHook = true;
    try {
      // 1. Pull remote PostgreSQL state into localStorage (for new devices/browsers)
      for (const [key, val] of Object.entries(remote)) {
        if (!SYNCED_KEYS.has(key)) continue;
        const serialized = stringifyForStorage(val);
        const currentLocal = window.localStorage.getItem(key);
        if (currentLocal === null) {
          origSetItem.call(window.localStorage, key, serialized);
          pulledFromRemote = true;
        } else if (currentLocal !== serialized) {
          // Remote DB is the source of truth across devices
          origSetItem.call(window.localStorage, key, serialized);
          pulledFromRemote = true;
        }
      }

      // 2. Migrate any existing localStorage data not yet in PostgreSQL (ZERO data loss!)
      for (const key of SYNCED_KEYS) {
        if (Object.prototype.hasOwnProperty.call(remote, key)) continue;
        const localRaw = window.localStorage.getItem(key);
        if (localRaw !== null) {
          toUpload[key] = safeParseJson(localRaw);
        }
      }
    } finally {
      suppressHook = false;
    }

    if (Object.keys(toUpload).length > 0) {
      await fetch("/api/state", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: toUpload }),
      }).catch(() => {});
    }

    if (pulledFromRemote && !sessionStorage.getItem("da_synced_once")) {
      sessionStorage.setItem("da_synced_once", "1");
      window.location.reload();
      return;
    }
    sessionStorage.setItem("da_synced_once", "1");
  } catch {
    // Keep working offline/localStorage if DB fetch hiccups
  }
}

function buildLiveNotifications() {
  const items = [];
  const now = Date.now();

  // 1. Unread client messages
  try {
    const rawThreads = localStorage.getItem("da_client_threads_v4");
    const threads = rawThreads ? JSON.parse(rawThreads) : [];
    if (Array.isArray(threads)) {
      for (const t of threads) {
        if (!t.archived && Number(t.unread || 0) > 0) {
          items.push({
            id: "msg-" + t.id,
            title: `${t.unread} unread message(s) from ${t.clientName}`,
            sub: `${t.company} · ${t.projectTitle}`,
            href: `messages.html?thread=${encodeURIComponent(t.id)}`,
            at: t.messages?.[t.messages.length - 1]?.at || now,
            kind: "message",
          });
        }
      }
    }
  } catch {}

  // 2. Active or recent payouts
  try {
    const rawW = localStorage.getItem("da_withdrawals");
    const list = rawW ? JSON.parse(rawW) : [];
    if (Array.isArray(list)) {
      for (const w of list.slice(0, 3)) {
        const amt = "$" + Number(w.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2 });
        items.push({
          id: "wd-" + w.id + "-" + w.status,
          title:
            w.status === "withdrawing"
              ? `Payout ${w.id} processing (${amt})`
              : `Payout ${w.id} rejected — funds returned`,
          sub: w.status === "withdrawing" ? "Estimated delivery: 1–3 business days" : "Available balance restored",
          href: "withdraw.html",
          at: w.rejectedAt || w.createdAt || now,
          kind: "payout",
        });
      }
    }
  } catch {}

  // 3. 2nd-of-month auto-lock reminder
  try {
    const d = new Date();
    const nextLock =
      d.getDate() >= 2
        ? new Date(d.getFullYear(), d.getMonth() + 1, 2)
        : new Date(d.getFullYear(), d.getMonth(), 2);
    const label = nextLock.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    items.push({
      id: "lock-" + label,
      title: `Monthly partner renewal on ${label}`,
      sub: "£200 access auto-locks on the 2nd of each month until renewed",
      href: "subscription.html",
      at: now - 3600 * 1000,
      kind: "billing",
    });
  } catch {}

  return items.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 8);
}

function getUnreadMessagesCount() {
  try {
    const raw = localStorage.getItem("da_client_threads_v4");
    const threads = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(threads)) return 0;
    return threads
      .filter((t) => !t.archived)
      .reduce((sum, t) => sum + Number(t.unread || 0), 0);
  } catch {
    return 0;
  }
}

function injectTopbarWidgets(header) {
  if (!header || document.querySelector("#da-notif-wrap")) return;

  const style = document.createElement("style");
  style.textContent = `
    .auth-sign-out {
      flex: 0 0 auto; margin-left: 10px; min-height: 36px; padding: 0 13px;
      border: 1px solid #d0d5dd; border-radius: 8px; background: #fff;
      color: #344054; font: 600 13px Inter, "Segoe UI", Arial, sans-serif; cursor: pointer;
    }
    .auth-sign-out:hover { border-color: #4f46e5; color: #4f46e5; }
    .da-msg-badge {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 18px; height: 18px; padding: 0 5px; margin-left: 6px;
      border-radius: 999px; background: #4f46e5; color: #fff;
      font-size: 11px; font-weight: 700; line-height: 1;
    }
    .da-notif-wrap { position: relative; flex: 0 0 auto; margin-left: 10px; }
    .da-notif-btn {
      position: relative; width: 36px; height: 36px; border-radius: 9px;
      border: 1px solid #d0d5dd; background: #fff; color: #344054;
      display: grid; place-items: center; cursor: pointer; font-size: 16px;
    }
    .da-notif-btn:hover { border-color: #4f46e5; color: #4f46e5; background: #eef2ff; }
    .da-notif-dot {
      position: absolute; top: -4px; right: -4px; min-width: 17px; height: 17px;
      padding: 0 4px; border-radius: 999px; background: #dc2626; color: #fff;
      font-size: 10px; font-weight: 800; display: grid; place-items: center;
      border: 2px solid #fff;
    }
    .da-notif-menu {
      position: absolute; top: 44px; right: 0; width: 330px; max-width: calc(100vw - 24px);
      background: #fff; border: 1px solid #e5e7eb; border-radius: 12px;
      box-shadow: 0 18px 40px rgba(15,23,42,.15); display: none; z-index: 90; overflow: hidden;
    }
    .da-notif-menu.show { display: block; }
    .da-notif-head {
      padding: 12px 14px; border-bottom: 1px solid #e5e7eb;
      display: flex; justify-content: space-between; align-items: center; font-size: 13px;
    }
    .da-notif-head button {
      border: none; background: none; color: #4f46e5; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .da-notif-list { max-height: 320px; overflow: auto; }
    .da-notif-item {
      display: block; padding: 11px 14px; text-decoration: none; color: #111827;
      border-bottom: 1px solid #f3f4f6; font-size: 13px;
    }
    .da-notif-item:hover { background: #f8fafc; }
    .da-notif-item strong { display: block; font-size: 13px; margin-bottom: 2px; }
    .da-notif-item span { display: block; font-size: 12px; color: #6b7280; }
    .da-notif-foot {
      padding: 10px 14px; text-align: center; background: #f9fafb; border-top: 1px solid #e5e7eb;
    }
    .da-notif-foot a { color: #4f46e5; font-size: 12.5px; font-weight: 650; text-decoration: none; }
    @media (max-width: 560px) {
      .auth-sign-out { margin-left: 6px; padding: 0 9px; min-height: 34px; }
    }
  `;
  document.head.append(style);

  // Notification Bell
  const wrap = document.createElement("div");
  wrap.id = "da-notif-wrap";
  wrap.className = "da-notif-wrap";
  wrap.innerHTML = `
    <button type="button" class="da-notif-btn" id="da-notif-btn" aria-label="Notifications">
      🔔<span class="da-notif-dot" id="da-notif-dot" hidden>0</span>
    </button>
    <div class="da-notif-menu" id="da-notif-menu">
      <div class="da-notif-head">
        <strong>Notifications</strong>
        <button type="button" id="da-notif-mark">Mark all read</button>
      </div>
      <div class="da-notif-list" id="da-notif-list"></div>
      <div class="da-notif-foot"><a href="activity.html">View all activity →</a></div>
    </div>
  `;
  header.append(wrap);

  const btn = wrap.querySelector("#da-notif-btn");
  const menu = wrap.querySelector("#da-notif-menu");
  const listEl = wrap.querySelector("#da-notif-list");
  const dotEl = wrap.querySelector("#da-notif-dot");
  const markBtn = wrap.querySelector("#da-notif-mark");

  function refreshBadges() {
    // 1. Messages nav unread counter
    const unreadMsgs = getUnreadMessagesCount();
    header.querySelectorAll('a[href="messages.html"]').forEach((a) => {
      let badge = a.querySelector(".da-msg-badge");
      if (unreadMsgs > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "da-msg-badge";
          a.appendChild(badge);
        }
        badge.textContent = String(unreadMsgs);
      } else if (badge) {
        badge.remove();
      }
    });

    // 2. Notification bell items
    const items = buildLiveNotifications();
    const readAt = Number(localStorage.getItem("da_notif_read_at") || 0);
    const unreadCount = items.filter((it) => Number(it.at || 0) > readAt).length;
    if (unreadCount > 0) {
      dotEl.hidden = false;
      dotEl.textContent = String(unreadCount);
    } else {
      dotEl.hidden = true;
    }

    listEl.innerHTML = items.length
      ? items
          .map(
            (it) => `
          <a class="da-notif-item" href="${it.href}">
            <strong>${it.title}</strong>
            <span>${it.sub}</span>
          </a>`,
          )
          .join("")
      : `<div style="padding:18px;text-align:center;font-size:13px;color:#6b7280">You're all caught up.</div>`;
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    refreshBadges();
    menu.classList.toggle("show");
  });
  menu.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => menu.classList.remove("show"));

  markBtn.addEventListener("click", () => {
    localStorage.setItem("da_notif_read_at", String(Date.now()));
    refreshBadges();
  });

  window.addEventListener("da:state-local-change", refreshBadges);
  refreshBadges();
  setInterval(refreshBadges, 15000);

  // Sign out button
  if (!document.querySelector("#auth-sign-out")) {
    const outBtn = document.createElement("button");
    outBtn.id = "auth-sign-out";
    outBtn.className = "auth-sign-out";
    outBtn.type = "button";
    outBtn.textContent = "Log out";
    outBtn.setAttribute("aria-label", "Log out");
    outBtn.addEventListener("click", async () => {
      outBtn.disabled = true;
      try {
        await fetch("/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } finally {
        window.location.replace("/login.html");
      }
    });
    header.append(outBtn);
  }
}

async function initializeAuth() {
  injectFlovooFavicon();
  const status = await fetchAuthStatus();
  const isLoginPage = window.location.pathname === "/login.html";

  if (isLoginPage) {
    if (status.authenticated) {
      window.location.replace("/index.html");
      return;
    }

    const form = document.querySelector("#login-form");
    const emailInput = document.querySelector("#email");
    const passwordInput = document.querySelector("#password");
    const submitButton = document.querySelector("#login-submit");
    const togglePassword = document.querySelector("#toggle-password");
    const forgotLink = document.querySelector("#forgot-password");
    const forgotMessage = document.querySelector("#forgot-message");
    const setupNotice = document.querySelector("#setup-notice");

    if (status.needsSetup && setupNotice) {
      setupNotice.hidden = false;
      submitButton.textContent = "Create account & continue";
    }

    if (togglePassword && passwordInput) {
      togglePassword.addEventListener("click", () => {
        const showing = passwordInput.type === "text";
        passwordInput.type = showing ? "password" : "text";
        togglePassword.textContent = showing ? "Show" : "Hide";
        togglePassword.setAttribute(
          "aria-label",
          showing ? "Show password" : "Hide password",
        );
      });
    }

    if (forgotLink && forgotMessage) {
      forgotLink.addEventListener("click", (event) => {
        event.preventDefault();
        forgotMessage.hidden = !forgotMessage.hidden;
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      hideError();

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      if (!email || !password) {
        showError("Please enter both email address and password.");
        return;
      }

      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");

      try {
        const endpoint = status.needsSetup ? "/auth/setup" : "/auth/login";
        const response = await fetch(endpoint, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          showError(payload.error || "Invalid email or password.");
          submitButton.disabled = false;
          submitButton.removeAttribute("aria-busy");
          return;
        }

        window.location.replace("/index.html");
      } catch (_error) {
        showError("Could not reach the server. Please try again.");
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
    });

    return;
  }

  if (!status.authenticated || !status.allowed) {
    window.location.replace("/login.html");
    return;
  }

  await initPostgresStateSync();
  const header = document.querySelector(".topbar");
  if (header) {
    injectTopbarWidgets(header);
  }
}

initializeAuth().catch((error) => {
  console.error("Authentication could not be initialized.", error);
  showError("Sign-in could not load. Please reload the page.");
});
