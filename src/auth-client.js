import { Clerk } from "@clerk/clerk-js";

async function initializeAuth() {
const configResponse = await fetch("/auth-config", { cache: "no-store" });
if (!configResponse.ok) {
  throw new Error("Authentication is not configured on the server.");
}

const { publishableKey, proxyUrl } = await configResponse.json();
const clerk = new Clerk(publishableKey);

const isLoginPage = window.location.pathname === "/login.html";

if (isLoginPage) {
  const clerkDomain = atob(publishableKey.split("_")[2]).slice(0, -1);
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://${clerkDomain}/npm/@clerk/ui@1/dist/ui.browser.js`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the sign-in form."));
    document.head.append(script);
  });
  await clerk.load({
    proxyUrl,
    ui: { ClerkUI: window.__internal_ClerkUICtor },
    localization: {
      signIn: {
        start: {
          title: "Sign in to DevArion Partner",
          subtitle: "Welcome back. Sign in to continue.",
        },
      },
      signUp: {
        start: {
          title: "Create your partner account",
          subtitle: "Use the email address authorized for this dashboard.",
        },
      },
    },
  });

  const statusResponse = await fetch("/auth/status", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!statusResponse.ok) {
    throw new Error("Could not verify the current sign-in status.");
  }
  const status = await statusResponse.json();
  const loading = document.querySelector("#auth-loading");
  const message = document.querySelector("#auth-message");
  const signInPanel = document.querySelector("#sign-in-panel");
  const signUpPanel = document.querySelector("#sign-up-panel");
  const mode = new URLSearchParams(window.location.search).get("mode");

  if (status.authenticated && status.allowed) {
    loading.hidden = true;
    window.location.replace("/index.html");
  } else if (status.authenticated) {
    loading.hidden = true;
    document.querySelector("#access-denied").hidden = false;
    document.querySelector("#sign-out-denied").addEventListener("click", () => {
      clerk.signOut({ redirectUrl: "/login.html" });
    });
  } else {
    message.hidden = !new URLSearchParams(window.location.search).has("access");
    if (message.hidden) {
      message.textContent = "";
    } else {
      message.textContent =
        "Is account ko dashboard access nahi diya gaya. Apne allowed account se login karein.";
    }

    if (mode === "signup") {
      signInPanel.hidden = true;
      signUpPanel.hidden = false;
      clerk.mountSignUp(document.querySelector("#sign-up-mount"), {
        signInUrl: "/login.html?mode=signin",
        forceRedirectUrl: "/auth/complete",
        fallbackRedirectUrl: "/auth/complete",
        appearance: {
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
        },
      });
    } else {
      signUpPanel.hidden = true;
      signInPanel.hidden = false;
      clerk.mountSignIn(document.querySelector("#sign-in-mount"), {
        signUpUrl: "/login.html?mode=signup",
        forceRedirectUrl: "/auth/complete",
        fallbackRedirectUrl: "/auth/complete",
        appearance: {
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
        },
      });
    }
    loading.hidden = true;
  }
} else {
  await clerk.load({ proxyUrl });
  if (!clerk.isSignedIn) {
    window.location.replace("/login.html");
  } else {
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
}
}

initializeAuth().catch((error) => {
  console.error("Authentication could not be initialized.", error);
  const loading = document.querySelector("#auth-loading");
  if (loading) loading.hidden = true;

  const errorPanel = document.querySelector("#auth-error");
  if (errorPanel) errorPanel.hidden = false;
});
