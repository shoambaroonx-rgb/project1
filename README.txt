# Partner dashboard (self-contained)

Run `npm run build && npm start`, then open the Replit preview and sign in or
create an account with the authorized email.

## Pages
- `index.html` — performance, commissions, withdraw entry, project preview
- `projects.html` — full marketplace (Starter → Enterprise), £200/month unlock
- `earnings.html` — ledger (TireFaster + project settlements), CSV export
- `team.html` — users, roles, invites
- `activity.html` — timeline + notifications
- `withdraw.html` — worldwide payouts
- `subscription.html` — £200 monthly billing / invoices
- `profile.html` / `settings.html` — account

## Rules in this demo
- Only the configured, verified email can access dashboard pages
- Dashboard data is illustrative and stored in the browser
- Monthly partner access: **£200 every month** to unlock new project offers
- Available withdraw: **$7,500** from TireFaster (29 Sep 2026)
- Withdrawals stay **Withdrawing** then auto-reject after 24h (local demo timer)
- Illustrative data only — not real money movement
