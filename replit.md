# Running this project on Replit

This is a multi-page HTML and JavaScript dashboard served by Express.
The `Start application` workflow builds the auth client and runs `npm start`
on port 5000. Open the preview and sign in with the authorized email and password.

Authentication uses PostgreSQL (`users` and `user_sessions` tables) with salted
`scrypt` password hashes and `HttpOnly` session cookies. Only the email configured
in `APP_ALLOWED_EMAIL` can sign in; all other emails and wrong passwords are
rejected with `401`. Never store plaintext passwords in source files or
environment variables.

On a fresh production database with no users yet, `/login.html` allows a one-time
setup for `APP_ALLOWED_EMAIL` only; once that account is created, setup is locked.

Dashboard data remains in browser local storage. Payment and withdrawal flows
are illustrative and do not move real money.
