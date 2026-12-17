# Running this project on Replit

This is a multi-page HTML and JavaScript dashboard served by Express.
The `Start application` workflow builds the Clerk client and runs `npm start`
on port 5000. Open the preview and sign in with the authorized email.

Sign-in uses Replit-managed Clerk. The server grants dashboard access only when
the account has a verified email matching `APP_ALLOWED_EMAIL`; other accounts
are denied. Never put user passwords in project files or environment variables:
the account owner sets a password directly through Clerk's sign-up form.
Development and Production use separate Clerk user stores, so the authorized
account must be created separately in each environment.

Dashboard data remains in browser local storage. Payment and withdrawal flows
are illustrative and do not move real money.
