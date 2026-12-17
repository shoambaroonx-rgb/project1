# Running this project on Replit

This is a multi-page HTML and JavaScript demo served by the Express server.
The `Start application` workflow builds the sign-in client and runs `npm start`
on port 5000. Open the preview
and sign in before accessing dashboard pages.

Sign-in uses Replit-managed Clerk. The server only grants dashboard access to
the configured `APP_ALLOWED_EMAIL`, and verifies that email with Clerk.
Authentication keys are provided through Replit Secrets. Users create their
account and password through the secure sign-up form; do not add passwords to
project files or environment variables.

Dashboard data remains in browser local storage. Payment and withdrawal flows
are illustrative and do not move real money.
