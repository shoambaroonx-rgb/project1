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

async function initializeAuth() {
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

  const header = document.querySelector(".topbar");
  if (header && !document.querySelector("#auth-sign-out")) {
    const button = document.createElement("button");
    button.id = "auth-sign-out";
    button.className = "auth-sign-out";
    button.type = "button";
    button.textContent = "Log out";
    button.setAttribute("aria-label", "Log out");
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await fetch("/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } finally {
        window.location.replace("/login.html");
      }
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
  showError("Sign-in could not load. Please reload the page.");
});
