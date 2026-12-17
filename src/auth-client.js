async function requestDemoSession(endpoint) {
  const response = await fetch(endpoint, {
    method: "POST",
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error("Demo access is unavailable.");
  }
}

async function initializeDemoAccess() {
  const statusResponse = await fetch("/auth/status", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!statusResponse.ok) {
    throw new Error("Could not check demo access.");
  }

  const status = await statusResponse.json();
  const isLoginPage = window.location.pathname === "/login.html";

  if (isLoginPage) {
    document.querySelector("#auth-loading").hidden = true;
    if (status.authenticated) {
      window.location.replace("/index.html");
      return;
    }

    const button = document.querySelector("#demo-login");
    const error = document.querySelector("#auth-error");
    const forgotLink = document.querySelector("#forgot-password");
    const forgotMessage = document.querySelector("#forgot-message");
    button.disabled = false;
    forgotLink.addEventListener("click", (event) => {
      event.preventDefault();
      forgotMessage.hidden = false;
    });
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
      error.hidden = true;

      try {
        await requestDemoSession("/demo-login");
        window.location.replace("/index.html");
      } catch (exception) {
        button.disabled = false;
        button.removeAttribute("aria-busy");
        error.hidden = false;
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
      await requestDemoSession("/demo-logout");
      window.location.replace("/login.html");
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

initializeDemoAccess().catch((error) => {
  console.error("Demo access could not be initialized.", error);
  const loading = document.querySelector("#auth-loading");
  if (loading) loading.hidden = true;

  const errorPanel = document.querySelector("#auth-error");
  if (errorPanel) errorPanel.hidden = false;
});
