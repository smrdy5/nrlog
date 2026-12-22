# FlowSpace Login Gate (React + Tailwind + Framer Motion on Vercel)

A dark Asana-styled login gate for **FlowSpace** powered by React, Vite, Tailwind CSS, Framer Motion, and Vercel Serverless Functions (`/api/login`, `/api/bootstrap`, `/api/logout`).

It connects server-side to your `USERS` sheet tab:
`UserID | Name | Email | Role | Avatar | TelegramChatId | Password`

*(Optional: add an `Active` column set to `FALSE` or `Inactive` to lock out a user without deleting their row.)*

## How It Works

1. **Zero Client Leaks:** The browser never fetches your Google Sheet or `Password` column. All credential checks happen inside Vercel Serverless Functions (`api/login.js`) or your Google Apps Script bridge (`apps-script/LoginGate.gs`).
2. **6-Hour Session Token:** Signing in issues a signed 6-hour token stored in `sessionStorage` on the browser and verified on every `GET /api/bootstrap` call (`Authorization: Bearer <token>`).
3. **Interactive Motion UI:** Pointer-tracking spotlight dot grid, aurora orbs, 3D tilt glass card, animated `Email` / `User ID` mode pill, spring shake on invalid credentials, Caps Lock warning pill, unlock particle burst, live 6-hour expiry bar, and `prefers-reduced-motion` support.
4. **Password Format Support:** Supports both existing plaintext values in the `Password` column and `sha256:<hex>` hashed values (recommended).

## Run Locally

```bash
npm install
npm run dev
```

`vite.config.js` includes a lightweight middleware that mounts `/api/login`, `/api/bootstrap`, and `/api/logout` locally so everything works out of the box during `npm run dev`.

## Deploy to Vercel

1. Push this folder to a GitHub/GitLab/Bitbucket repository (or run `npx vercel`).
2. Import the repo in Vercel (framework preset is auto-detected as **Vite**).
3. In **Project Settings → Environment Variables**, add:
   - `SESSION_SECRET` — strong random secret (at least 32 chars):
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `GOOGLE_SHEET_ID` — `1s9deKKruMN08iHkDWPhG7ACDEYbUBKO8R3x8cHrGCH0`
   - `GOOGLE_USERS_SHEET` — `USERS`
   - Optional emergency fallback: `ADMIN_EMAIL`, `ADMIN_PASSWORD`

## Important Security Step Before Going Live

Your Google Sheet link is currently shared as **Anyone with the link**, which means anyone who finds the Sheet ID could download the `USERS` tab (including passwords). Lock it down using **one** of these two options:

### Option A — Google Apps Script Bridge (Recommended for existing FlowSpace apps)
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Paste [apps-script/LoginGate.gs](./apps-script/LoginGate.gs) into the project (merge your real `getBootstrapData` data inside `getBootstrapData(token)`).
3. Deploy as **Web app** (*Execute as: Me*, *Who has access: Anyone*).
4. Copy the Web App URL into Vercel as `APPS_SCRIPT_URL` (and optionally set a matching `APPS_SCRIPT_SHARED_SECRET`).
5. Change your Google Sheet sharing back to **Restricted**.

### Option B — Private Google Sheets API via Service Account
1. Create a Google Cloud Service Account with the **Google Sheets API** enabled.
2. Share your **Restricted** Google Sheet with the service account email (**Viewer**).
3. Add `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` to Vercel Environment Variables.
