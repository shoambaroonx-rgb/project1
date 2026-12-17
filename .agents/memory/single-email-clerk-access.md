---
name: Single-email Clerk access
description: The user's access policy for the partner dashboard.
---

The user wants real Clerk email/password sign-in, with dashboard access limited to one configured, verified email. Public demo access is no longer desired.

**Why:** the user changed from a public demo to a single-account login so other email/password combinations cannot access the dashboard.

**How to apply:** Enforce the verified-email allowlist on the server, not only in the UI. Never store the account password in code or environment variables; the user sets it directly through Clerk. Development and Production have separate Clerk user stores.
