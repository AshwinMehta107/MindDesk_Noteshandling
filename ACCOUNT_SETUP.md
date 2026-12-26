# MINO sign-in setup

Set `MONGODB_URL` and `SESSION_SECRET` in `Backend/.env`. Use `VITE_API_URL=/api` in `Frontend/.env` for local development. Keep secrets out of Git and frontend variables.

## Email verification and password reset

Use a mailbox or transactional mail provider that supports authenticated SMTP. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`. Use the provider's SMTP credential or app password. Set `SMTP_FROM` to a sender authorized by that provider. The backend uses STARTTLS on port 587 or TLS on 465.

Once configured, new email signups need a six-digit code. Existing users can verify their email under Profile. Forgot password sends a separate code. Each code lasts ten minutes, allows five attempts and can be used once. Resetting the password invalidates existing sessions.

Without SMTP, email signup still works locally and accounts remain unverified. Password recovery requires SMTP.

## Google sign-in

Create a Google OAuth web client for this app. Add `http://localhost:5173` to its authorized JavaScript origins for local development. Add the deployed frontend origin separately when needed. Save the web client ID as `GOOGLE_CLIENT_ID` in `Backend/.env`. The app uses the Google Identity Services button and verifies the returned ID token on the backend. A Google account with an email already registered by password must continue using password login.

## Start and check

Restart the backend after changing environment settings and refresh the browser. From the project root in separate PowerShell terminals, run `npm.cmd --prefix Backend run dev` and `npm.cmd --prefix Frontend run dev`. Open http://localhost:5173.

For integration tests use a test database. In PowerShell set `$env:RUN_DB_TESTS='1'` and run `npm.cmd --prefix Backend test`. This creates temporary accounts, uses simulated email and Google providers, and removes its test records afterward.
