---
name: Single-email PostgreSQL auth
description: Database-backed email/password authentication policy for the partner dashboard.
---

The app uses self-hosted PostgreSQL authentication (`users` and `user_sessions` tables) with salted `scrypt` password hashes and `HttpOnly` session cookies, restricted strictly to `APP_ALLOWED_EMAIL`.

**Why:** Replit-managed Clerk repeatedly failed to load in the user's browser preview, and the user explicitly asked for a database-backed single-email email/password login that rejects all other emails and passwords.

**How to apply:** Keep authentication self-contained on the Express server + PostgreSQL (no external auth CDN scripts). Never store plaintext passwords in code or environment variables. On a fresh empty database (such as first publish to production), `/auth/setup` allows one-time password registration only for `APP_ALLOWED_EMAIL`, then locks permanently.
