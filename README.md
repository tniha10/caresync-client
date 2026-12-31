# CareSync Client

Next.js 15 (App Router) frontend for **CareSync**, a role-based telehealth and specialist care booking platform for patients, verified doctors/operators and administrators. It provides the public website, Better Auth authentication and the three role dashboards, and communicates with the CareSync Express API for live data and protected operations.

- **Live website URL:** **Pending — deployment is pending.** The website is currently running locally and has **not been deployed**, so there is no live hosted URL.
- **Local website URL (currently running):** `http://localhost:3000`
- **Local API URL (currently running):** `http://localhost:5000` (health check: `GET /api/health`)
- **Client GitHub repository:** https://github.com/tniha10/caresync-client
- **Server GitHub repository:** https://github.com/tniha10/caresync-server

> **Medical and demo-data note:** CareSync provides appointment scheduling and general health information, not medical diagnosis, prescriptions or emergency care. Sample doctors, testimonials, statistics, advisory members and partner centers are demonstration content. Do not treat sample profiles or unverified logins as real clinical accounts.

## Features

- **Public site:** animated hero and specialist search, live verified doctor directory with compound filters and pagination, doctor profiles with real-time slot booking, 6 department cards, 4-step workflow, About Us, Contact with public support ticket submission (guests and signed-in users), and an AI Health Assistant (guest-accessible, general guidance only, never diagnosis or prescriptions).
- **Authentication:** Better Auth with email/password, optional Google OAuth, registration role selection (Patient or Doctor/Operator), password rules, HTTP-only session cookies, JWT tokens for the Express API, blocked-account handling, private route protection and secure logout. Public registration can never create an admin.
- **Patient dashboard** (`/dashboard/patient`): appointments with status badges, backend-verified payments and downloadable PDF receipts, cancellation of pending or eligible confirmed appointments (backend refund rules apply), consultation notes, and post-visit rating/feedback.
- **Operator dashboard** (`/dashboard/operator`): session-derived doctor identity, doctor credential application and profile editing, consultation slot CRUD with server-side overlap/duplicate prevention, patient queue with symptoms/history, attendance, status workflow, prescriptions/downloadable notes, and live MongoDB aggregation analytics/earnings. Slot, queue and analytics tools require an approved doctor profile.
- **Admin dashboard** (`/dashboard/admin`): license document review and approve/reject, suspend/reactivate, user role management and blocking (admin promotion itself is restricted to the bootstrap script), global appointments with cancellation/refunds, transaction audit, global analytics and support ticket triage.
- **Uploads:** profile image uploads go through the Express API to ImgBB, while doctor license/certificate files are stored privately on the server's local filesystem (not ImgBB). See [Uploads and document access](#uploads-and-document-access).
- **UI/UX:** responsive clinical teal design system, dark/light theme toggle with persistence, Lucide icons, Sonner toasts (through `ToastProvider`), Framer Motion hero/reveal animations, loading/empty/error states, and PDF receipt and consultation note downloads with jsPDF.

## Tech stack

- **Runtime:** Node.js `>=18.18` (from `package.json` `engines`) and npm
- **Framework:** Next.js 15 (App Router, installed `15.5.x`) and React 19
- **Authentication:** Better Auth with `@better-auth/mongo-adapter` and the JWT plugin; HTTP-only cookies for the web app and Bearer JWTs for the Express API
- **Database:** MongoDB (shared with the Express server) via the official `mongodb` driver; Better Auth user IDs are string UUIDs
- **Styling and UI:** custom CSS design tokens (no UI framework lock-in), Lucide React, Sonner and Framer Motion
- **PDF generation:** jsPDF (receipts and consultation notes in the browser)
- **Tooling:** ESLint with `eslint-config-next` via `next lint`, and `tsx` to run the TypeScript admin bootstrap script

## Project structure

This folder is the root of the `caresync-client` repository. In the combined local workspace it sits beside `server/`:

```text
caresync/
├── client/                       # This Next.js app (independent Git repository)
│   ├── src/app/                  # App Router pages, dashboards and /api/auth/[...all] route
│   ├── src/components/           # Shared UI, upload controls, PDF buttons and layout
│   ├── src/lib/                  # Better Auth config, auth client, API helper and constants
│   ├── src/hooks/                # Client hooks, including private-route guards
│   ├── scripts/create-admin.ts   # Admin bootstrap script (executed with tsx)
│   ├── middleware.js             # Edge session-cookie guard for private routes
│   ├── next.config.mjs           # Next.js configuration
│   ├── package.json              # Dependencies and npm scripts
│   └── .env.example              # Environment variable names/template (no secrets)
└── server/                       # Separate Express API repository
```

There is **no root `package.json`** in the combined `caresync/` folder, so run `npm` commands inside `client/` or `server/`, never in the parent folder.

## Installation

### Prerequisites

- Node.js `>=18.18` and npm (Node.js 20 LTS or newer satisfies both apps' `engines` ranges).
- Access to a MongoDB database (local MongoDB or MongoDB Atlas) shared by the client and server.
- The Express server (`server/` locally, or cloned from https://github.com/tniha10/caresync-server). The public UI shell can render without it, but authentication and live data require both apps.

If you do not already have the projects locally, you can clone the two independent repositories into sibling `client` and `server` folders:

```bash
git clone https://github.com/tniha10/caresync-server.git server
git clone https://github.com/tniha10/caresync-client.git client
```

Then install this app's dependencies from inside `client/`:

```bash
cd client
npm install
```

(`npm ci` can also be used for a clean install from `package-lock.json`.) If your terminal is already inside `client/`, run only `npm install`.

## Local setup and running

### 1. Configure client environment variables

Create `client/.env.local` from `.env.example` **if `.env.local` does not already exist**:

```powershell
# PowerShell (from inside client/)
Copy-Item .env.example .env.local
```

```bash
# macOS / Linux (from inside client/)
cp .env.example .env.local
```

If you already have a working `.env.local`, **do not overwrite it**; add only any missing variable names. Fill in values privately on your machine. Only variable names and purposes are documented here—never commit `.env.local` or write real secrets in documentation.

| Variable | Required for local setup? | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes — set explicitly | MongoDB connection string used by Better Auth. Point it to the same MongoDB deployment and database used by the Express server. |
| `MONGODB_DB_NAME` | Yes — keep matching server | Shared database name. `.env.example` sets `caresync`; use the exact same database name in `server/.env`. |
| `BETTER_AUTH_SECRET` | Yes | Long random signing secret for Better Auth sessions/JWTs. Keep it private; production requires it. |
| `BETTER_AUTH_URL` | Yes | Canonical browser origin for Better Auth (locally `http://localhost:3000`). Must match the server's `AUTH_BASE_URL` because JWT issuer, audience and JWKS URL are based on it. |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express API (locally `http://localhost:5000`). This value is public in browser code; never put a secret in any `NEXT_PUBLIC_` variable. |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID. Both Google variables must be set to enable Google sign-in; OAuth runs through Better Auth in this Next.js app. |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret (keep private). The Express server does not use this variable. |
| `ADMIN_SETUP_KEY` | Only for admin bootstrap | Private key checked by `npm run create-admin` in `client/`. It is not needed to run or sign in to the website. |

Stripe, SSLCommerz, AI-provider and ImgBB keys belong in **`server/.env`**, not in `client/.env.local`.

### 2. Start the server and client together

Open **two terminals**. The commands below assume both terminals start at the combined `caresync/` project root (if a terminal is already inside `server/` or `client/`, omit that folder's `cd`).

**Terminal 1 — Express API (`server/`):**

```powershell
cd server
npm install
# If server/.env does not exist yet: Copy-Item .env.example .env
# Edit server/.env and set MONGODB_URI; keep MONGODB_DB_NAME, CLIENT_URL and AUTH_BASE_URL aligned with the client.
npm run dev
```

**Terminal 2 — Next.js client (`client/`):**

```powershell
cd client
npm install
npm run dev
```

On default settings:

1. Open the local website at `http://localhost:3000`.
2. Check the API at `http://localhost:5000/api/health` (returns a success message when the server is connected to MongoDB).
3. Confirm server `CLIENT_URL` allows the client origin (`http://localhost:3000` by default) and server `AUTH_BASE_URL` matches client `BETTER_AUTH_URL` (`http://localhost:3000` locally).

Both processes can run in either start order, but keep both running before testing sign-in, protected API requests, booking or dashboards. The Next.js development server handles `/api/auth/*`; the Express server handles `/api/doctors`, `/api/appointments`, `/api/uploads/*` and the other application endpoints.

### 3. Optional sample data and checks

From `server/`, you can optionally insert 6 demonstration specialist profiles and run the API contract tests:

```bash
cd server
npm run seed
npm test
```

- `npm run seed` writes 6 profiles flagged `isSample: true` (`SAMPLE-BMDC-*` license numbers). It **does not create login users or passwords**.
- `npm test` runs 20 server API tests with database and JWT middleware stubbed; no live MongoDB connection or external API keys are needed (verified locally: 20/20 passing).
- For client static checks, run `npm run lint` inside `client/` (see [Scripts](#scripts)).

## Scripts

These match `client/package.json` exactly:

| Script | Underlying command in `package.json` | What it does |
| --- | --- | --- |
| `npm run dev` | `next dev` | Starts Next.js in development mode with hot reloading (default `http://localhost:3000`). |
| `npm run build` | `next build` | Creates an optimized production build in `.next`. Run this before `npm start`. |
| `npm start` | `next start` | Starts Next.js in **production** mode and serves an existing production build. It requires a prior `npm run build` and does not provide development hot reloading. |
| `npm run lint` | `next lint` | Runs ESLint through Next.js's `next lint` command using `.eslintrc.json` (`eslint` and `eslint-config-next` are installed). It does not run tests; pass `-- --fix` only if you want ESLint to apply automatic fixes to source files. |
| `npm run create-admin` | `tsx scripts/create-admin.ts` | Runs the TypeScript admin bootstrap script with `tsx`: creates a **new** Better Auth user in MongoDB and updates its role to `admin`. Requires `MONGODB_URI` and `ADMIN_SETUP_KEY` in `.env.local`, and a password of **at least 12 characters** containing uppercase, lowercase and a number. |

**Note:** `client/package.json` does **not** define a `test` script. Do not use `npm test` in `client/`; API tests live in `server/` (`cd server`, then `npm test`).

## Test credentials

> **Status: verified test accounts still needed.** Only credentials confirmed to sign in against the current project should be listed as working. Test credentials must never be real personal or production passwords.

| Role | Test email | Test password | Verification status and notes |
| --- | --- | --- | --- |
| **Admin** (`admin`) | Needs verified test account | Needs verified test account | **Not confirmed for this setup.** The assignment-provided `admin@caresync.com` user was **not found** in the configured MongoDB database, and a sign-in attempt with the supplied password against the running local app returned **HTTP 401**. It is therefore intentionally not presented as a working login. |
| **Operator** (`operator`) | Needs verified test account | Needs verified test account | **Needs a verified test account.** No password-confirmed operator test credentials were found in project source, scripts, documentation, environment examples or Git history. Local database accounts without known, verifiable passwords are not listed as test credentials. |
| **Patient** (`user`) | Needs verified test account | Needs verified test account | **Needs a verified test account.** No password-confirmed patient test credentials were found in project source, scripts, documentation, environment examples or Git history. |

### How to create and verify local test accounts

1. **Patient (`user`):**
   - Open `http://localhost:3000/sign-up` and choose **Patient**.
   - Use a test email and a password of at least **6 characters** with at least one **uppercase** and one **lowercase** letter.
   - Sign in at `/sign-in` and confirm the redirect to `/dashboard/patient`. Once verified, enter the email and password in the table above.
2. **Operator (`operator`):**
   - Open `http://localhost:3000/sign-up` and choose **Doctor / Operator** (same password rules: 6+ characters, uppercase and lowercase).
   - Sign in, open `/dashboard/operator/profile` and submit a doctor application with a license document (uploaded file or document URL).
   - Sign in with an admin account and approve the application in the Admin dashboard doctor-verification page (`/dashboard/admin/doctors`).
   - Confirm the operator can sign in and open `/dashboard/operator/slots` or `/dashboard/operator/patients`. Approved, non-suspended doctor status is required for those tools. Record the verified test credentials in the table only after testing them.
   - Do **not** use `npm run seed` profiles for login: they are directory demo records with no `users` login account or password.
3. **Admin (`admin`):** public registration and the admin role-change API deliberately prevent creating new admins. Use the private bootstrap script from inside **`client/`** after setting `ADMIN_SETUP_KEY` in `client/.env.local`:

   ```powershell
   # PowerShell — run from client/. Replace the quoted placeholders with your own local test values.
   # Keep the script argument and .env.local ADMIN_SETUP_KEY identical.
   npm run create-admin -- "admin@example.com" "YOUR_STRONG_12_CHAR_PASSWORD" "YOUR_ADMIN_SETUP_KEY" "CareSync Admin"
   ```

   Notes on how this script actually works:
   - Replace `"YOUR_STRONG_12_CHAR_PASSWORD"` with a local test password of **12+ characters including uppercase, lowercase and a number**. (The shorter assignment password does not meet this client script's 12-character minimum even if you bootstrap a new account.)
   - It calls Better Auth directly through `tsx` and updates MongoDB, so **the Next.js dev server does not need to be running** for this client script.
   - It creates a **new** email account; if that email is already registered, user creation fails rather than promoting the existing user.
   - An alternative script exists at `server/scripts/create-admin.js` (run from `server/` with its own `ADMIN_SETUP_KEY` set in `server/.env`). That version requires 8+ characters with uppercase and lowercase, promotes an existing email without changing its password, and needs the Next.js app reachable at `AUTH_BASE_URL` when creating a new user.
   - After creating an admin, verify a real sign-in at `http://localhost:3000/sign-in` before replacing the Admin row in the table above.

## Uploads and document access

The two upload paths work differently:

- **Profile images** (`src/components/ImageUpload.jsx` → `POST /api/uploads/image`): the browser sends a base64 PNG, JPEG, WebP or GIF image (max **4 MB** decoded). Express checks image magic bytes and forwards the image to **ImgBB** using the server-side `IMGBB_API_KEY`. This requires `IMGBB_API_KEY` in `server/.env` and returns an ImgBB URL. Any signed-in user with a valid JWT can use it.
- **Doctor verification documents** (`src/components/DocumentUpload.jsx` → `POST /api/uploads/document`): accepts **PDF, PNG, JPG/JPEG or WebP** files up to **5 MB** (decoded) or a pasted `http(s)` document URL. File uploads are validated (base64, MIME type and magic bytes) and **saved locally by the Express server in `server/storage/documents/` — they are not uploaded to ImgBB and do not need `IMGBB_API_KEY`**.
  - Only JWT-authenticated users with role `operator` or `admin` can call the document upload endpoint (operators do not need an approved profile yet, because they upload documents as part of applying).
  - Express returns an API reference of the form `/api/uploads/documents/<generated-filename>`, not a public static link.
  - To open it, the client (`openProtectedDocument` in `src/lib/api.js`) sends a `fetch` request with `Authorization: Bearer <Better Auth JWT>`, turns the response into a Blob URL and opens it in a new tab. Opening the raw URL directly in a browser address bar without that header will not attach the token.
  - Admins can open all stored verification documents; operators can open only their own uploaded/linked documents.

## Callback URLs

`<BETTER_AUTH_URL>`, `<CLIENT_URL>` and `<SERVER_URL>` below are configuration placeholders, **not live URLs**. Deployment is pending; locally these origins are `http://localhost:3000` for the client and `http://localhost:5000` for the Express API.

- **Google OAuth callback (Next.js Better Auth route):** `<BETTER_AUTH_URL>/api/auth/callback/google`
- **Stripe Checkout success redirect:** `<CLIENT_URL>/payment/success?session_id={CHECKOUT_SESSION_ID}&ref=<BOOKING_REFERENCE>`
- **Stripe Checkout cancel redirect:** `<CLIENT_URL>/payment/cancel?appointment_id=<APPOINTMENT_ID>`
- **Stripe webhook (Express API, set in the Stripe Dashboard):** `<SERVER_URL>/api/payments/webhook`
- **SSLCommerz gateway endpoints (implemented on the Express API, not Next.js):** `/api/payments/sslcommerz/success`, `/api/payments/sslcommerz/ipn`, `/api/payments/sslcommerz/fail` and `/api/payments/sslcommerz/cancel`.

> **SSLCommerz configuration caveat in the current code:** `initSslCommerz` in `server/src/routes/payments.js` builds those four gateway callback URLs using `getClientUrl()` (the first origin in `CLIENT_URL`), and the SSLCommerz handlers also redirect browsers back to `CLIENT_URL`. That means the gateway URLs sent to SSLCommerz currently use the client origin even though Next.js does **not** host `/api/payments/sslcommerz/*`. Before testing SSLCommerz live in sandbox/production, make sure requests to `<CLIENT_URL>/api/payments/sslcommerz/*` are proxied or routed to the Express server (and `CLIENT_URL` still serves the frontend pages), or adjust that routing configuration. SSLCommerz Sandbox also cannot reach `localhost` callbacks without a public tunnel/reachable domain.

Payment callback and status pages on the client (`/payment/success`, `/payment/cancel`, `/payment/fail`) are **read-only** with respect to appointment confirmation. Appointment confirmation happens only in the Express backend after Stripe webhook verification or SSLCommerz `validateOrder` validation.

## Deployment (Vercel)

> **Deployment is pending.** This project is not deployed to Vercel yet, so there is no production Vercel URL to list. The steps below are for future deployment.

1. Import the client repository (`https://github.com/tniha10/caresync-client`) as its own Vercel project. When using that standalone repository, `package.json` is at the repository root; if importing from a monorepo instead, set the Root Directory to `client`.
2. In Vercel project settings, set the required client variable names listed above: `MONGODB_URI`, `MONGODB_DB_NAME`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `NEXT_PUBLIC_API_URL`. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` only if Google OAuth is enabled. `ADMIN_SETUP_KEY` is not needed for normal Vercel runtime serving.
3. Set `BETTER_AUTH_URL` to the deployed Vercel origin and `NEXT_PUBLIC_API_URL` to the deployed Express/Render origin (no trailing slash needed).
4. On the Express host, set `CLIENT_URL` and `AUTH_BASE_URL` to the exact deployed Vercel origin and use the same MongoDB database.
5. Add `<deployed BETTER_AUTH_URL>/api/auth/callback/google` to the authorized redirect URIs in Google Cloud Console if OAuth is enabled. Point the Stripe webhook to `<deployed API origin>/api/payments/webhook`, and review the SSLCommerz callback caveat above before enabling SSLCommerz.
6. Redeploy after changing environment variables, then verify sign-in, role-based redirects, booking, slot management, admin verification, protected document access, profile image uploads (requires `IMGBB_API_KEY`) and payment callbacks.

## Notes

- Sample doctors are seeded with `isSample: true`, and all sample testimonials, statistics, advisory members and partner centers are explicitly labelled as sample content.
- `npm run build` can run before host environment variables exist, but a real production server requires `MONGODB_URI`, `BETTER_AUTH_SECRET` and `NEXT_PUBLIC_API_URL` (enforced in the client code).
- Better Auth generates string UUIDs so the client and Express API share consistent `users._id` values.
- Never commit `.env.local` or real credentials. Only `.env.example` is tracked.
