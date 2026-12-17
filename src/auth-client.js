import { Clerk } from "@clerk/clerk-js";

const appearance = {
  elements: {
    rootBox: { width: "100%" },
    cardBox: { width: "100%", maxWidth: "100%" },
    card: { width: "100%", maxWidth: "100%" },
  },
  variables: {
    colorPrimary: "#4f46e5",
    colorForeground: "#172033",
    colorBackground: "#ffffff",
    colorInput: "#ffffff",
    colorInputForeground: "#172033",
    fontFamily: "Inter, Segoe UI, Arial, sans-serif",
    borderRadius: "10px",
  },
};

async function loadClerkUi(publishableKey, proxyUrl) {
  const clerkDomain = atob(publishableKey.split("_")[2]).slice(0, -1);
  const uiPath = "/npm/@clerk/ui@1/dist/ui.browser.js";
  const scriptUrl = proxyUrl
    ? `${proxyUrl.replace(/\/$/, "")}${uiPath}`
    : `https://${clerkDomain}${uiPath}`;

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => {
      const host = new URL(scriptUrl).host;
      reject(new Error(`Could not load the Clerk sign-in UI from ${host}.`));
    };
    document.head.append(script);
  });
}

async function fetchAuthStatus() {
  const response = await fetch("/auth/status", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Could not verify account access.");
  }
  return response.json();
}

function showError(message) {
  const panel = document.querySelector("#auth-error");
  panel.querySelector("[data-error-message]").textContent = message;
  panel.hidden = false;
}

async function initializeAuth() {
  const configResponse = await fetch("/auth-config", { cache: "no-store" });
  if (!configResponse.ok) {
    throw new Error("Authentication is not configured on the server.");
  }

  const { publishableKey, proxyUrl } = await configResponse.json();
  const clerk = new Clerk(publishableKey);
  const isLoginPage = window.location.pathname === "/login.html";

  if (isLoginPage) {
    await loadClerkUi(publishableKey, proxyUrl);
    await clerk.load({
      proxyUrl: proxyUrl || undefined,
      ui: { ClerkUI: window.__internal_ClerkUICtor },
      localization: {
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to continue to your partner dashboard.",
          },
        },
        signUp: {
          start: {
            title: "Create your partner account",
            subtitle: "Only the authorized email can access this dashboard.",
          },
        },
      },
    });

    const status = await fetchAuthStatus();
    document.querySelector("#auth-loading").hidden = true;

    if (status.authenticated && status.allowed) {
      window.location.replace("/index.html");
      return;
    }

    if (status.authenticated) {
      document.querySelector("#access-denied").hidden = false;
      document.querySelector("#sign-out-denied").addEventListener("click", () => {
        clerk.signOut({ redirectUrl: "/login.html" });
      });
      return;
    }

    if (clerk.isSignedIn) {
      showError(
        "Your sign-in session was not recognized by the dashboard. Reload and try again.",
      );
      return;
    }

    const message = document.querySelector("#auth-message");
    if (new URLSearchParams(window.location.search).has("access")) {
      message.hidden = false;
      message.textContent =
        "This email is not authorized to access the dashboard. Use the approved account.";
    }

    const mode = new URLSearchParams(window.location.search).get("mode");
    if (mode === "signup") {
      document.querySelector("#sign-in-panel").hidden = true;
      document.querySelector("#sign-up-panel").hidden = false;
      clerk.mountSignUp(document.querySelector("#sign-up-mount"), {
        signInUrl: "/login.html?mode=signin",
        forceRedirectUrl: "/auth/complete",
        fallbackRedirectUrl: "/auth/complete",
        appearance,
      });
    } else {
      document.querySelector("#sign-up-panel").hidden = true;
      document.querySelector("#sign-in-panel").hidden = false;
      clerk.mountSignIn(document.querySelector("#sign-in-mount"), {
        signUpUrl: "/login.html?mode=signup",
        forceRedirectUrl: "/auth/complete",
        fallbackRedirectUrl: "/auth/complete",
        appearance,
      });
    }
    return;
  }

  await clerk.load({ proxyUrl: proxyUrl || undefined });
  const status = await fetchAuthStatus();
  if (!clerk.isSignedIn || !status.authenticated) {
    window.location.replace("/login.html");
    return;
  }
  if (!status.allowed) {
    await clerk.signOut({ redirectUrl: "/login.html?access=denied" });
    return;
  }

  const header = document.querySelector(".topbar");
  if (header && !document.querySelector("#auth-sign-out")) {
    const button = document.createElement("button");
    button.id = "auth-sign-out";
    button.className = "auth-sign-out";
    button.type = "button";
    button.textContent = "Log out";
    button.setAttribute("aria-label", "Log out");
    button.addEventListener("click", () => {
      clerk.signOut({ redirectUrl: "/login.html" });
    });
    header.append(button);

    const style = document.createElement("style");
    style.textContent = `
      .auth-sign-out {
        flex: 0 0 auto; margin-left: 14px; min-height: 38px; padding: 0 13px;
        border: 1px solid #d0d5dd; border-radius: 8px; background: #fff;
        color: #344054; font: 600 13px Inter, "Segoe UI", Arial, sans-serif; cursor: pointer;
      }
      .auth-sign-out:hover { border-color: #4f46e5; color: #4f46e5; }
      @media (max-width: 560px) {
        .auth-sign-out { margin-left: 8px; padding: 0 9px; min-height: 34px; }
      }
    `;
    document.head.append(style);
  }
}

initializeAuth().catch((error) => {
  console.error("Authentication could not be initialized.", error);
  const loading = document.querySelector("#auth-loading");
  if (loading) loading.hidden = true;
  if (document.querySelector("#auth-error")) {
    showError(
      error instanceof Error
        ? error.message
        : "Sign-in could not load. Check your connection and try again.",
    );
  }
});
