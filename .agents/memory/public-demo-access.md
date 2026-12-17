---
name: Public demo access
description: The user's chosen access mode for this partner dashboard.
---

The user chose a passwordless public demo login for both the Dev preview and the published app.

**Why:** Clerk sign-in repeatedly failed in the preview, and the user explicitly chose a public demo after being told that any visitor can access every dashboard page.

**How to apply:** Keep the public-access warning visible. Login-like examples must remain non-interactive and must not accept or store visitor credentials; the demo-entry action opens the dashboard directly.
