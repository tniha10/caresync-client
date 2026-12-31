# CareSync Client

Next.js 15 (App Router) frontend for **CareSync**, a role-based telehealth and specialist care booking platform for patients, verified doctors/operators and administrators.

> **Deployment status:** live URL and repository URLs are intentionally left as placeholders until the project is deployed and pushed. Do not treat sample credentials or sample seeded profiles as real clinical data.

- **Live website:** Pending (not deployed yet).
- **Client repository:** Pending (no public repository URL provided).
- **Server repository:** Pending (no public repository URL provided).

## Features

- **Public site:** animated hero and specialist search, live verified doctor directory with compound filters and pagination, doctor profiles with real-time slot booking, 6 department cards, 4-step workflow, About Us, Contact with public support ticket submission (guests and signed-in users), and an AI Health Assistant (guest-accessible, general guidance only, never diagnosis or prescriptions).
- **Authentication:** Better Auth with email/password, optional Google OAuth, registration role selection (Patient or Doctor/Operator), password rules, HTTP-only session cookies, JWT tokens for the Express API, blocked-account handling, private route protection and secure logout. Public registration can never create an admin.
- **Patient dashboard** (`/dashboard/patient`): appointments with status badges, backend-verified payments and downloadable PDF receipts, pending cancellation, consultation notes, and post-visit rating/feedback.
- **Operator dashboard** (`/dashboard/operator`): session-derived doctor identity, doctor credential application and profile editing, consultation slot CRUD with server-side overlap/duplicate prevention, patient queue with symptoms/history, attendance, status workflow, prescriptions/downloadable notes, and live MongoDB aggregation analytics/earnings.
- **Admin dashboard** (`/dashboard/admin`): license document review and approve/reject, suspend/reactivate, user role management and blocking, global appointments with cancellation/refunds, transaction audit, global analytics and support ticket triage.
- **UI/UX:** responsive clinical teal design system, dark/light theme toggle with persistence, Lucide icons, Sonner toasts, Framer Motion hero/reveal animations, loading/empty/error states, PDF receipt and consultation note downloads.

## Tech stack

- Next.js 15 (App Router), React 19
- Better Auth (`@better-auth/mongo-adapter`, JWT plugin)
- Tailored CSS design tokens (no UI framework lock-in)
- Lucide React, Sonner, Framer Motion, jsPDF

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` (PowerShell: `copy .env.example .env.local`) and configure:

   | Variable | Description |
   | --- | --- |
   | `MONGODB_URI` | MongoDB connection string (same database as the server) |
   | `MONGODB_DB_NAME` | Database name, e.g. `caresync` |
   | `BETTER_AUTH_SECRET` | Long random signing secret (64+ chars) |
   | `BETTER_AUTH_URL` | Full client origin, e.g. `http://localhost:3000` |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth credentials |
   | `ADMIN_SETUP_KEY` | Private setup key used only by the first-admin script |
   | `NEXT_PUBLIC_API_URL` | Express API base URL, e.g. `http://localhost:5000` |

   Never commit `.env.local` or real credentials. Only `.env.example` is tracked.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`. The Express server must also be running for live data and API actions.

## First admin account

Public sign-up creates only `user` (patient) or `operator` (doctor) accounts. After setting `ADMIN_SETUP_KEY` and starting the Next.js app (so the JWKS endpoint is reachable), bootstrap the first admin:

```bash
npm run create-admin -- <admin@example.com> <STRONG_12_PLUS_CHAR_PASSWORD> <ADMIN_SETUP_KEY> "CareSync Admin"
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint through `next lint` |
| `npm run create-admin -- ...` | Create the first admin account |

## Callback URLs

Configure these on the corresponding providers:

- Google OAuth callback: `<BETTER_AUTH_URL>/api/auth/callback/google`
- Stripe success URL: `<CLIENT_URL>/payment/success?session_id={CHECKOUT_SESSION_ID}&ref=...`
- Stripe cancel URL: `<CLIENT_URL>/payment/cancel?appointment_id=...`
- SSLCommerz success/fail/cancel/IPN: `<SERVER_URL>/api/payments/sslcommerz/*` (set `CLIENT_URL` on the server so gateways redirect back here)

Payment callbacks are read-only on the client. Appointment confirmation happens only in the Express backend after Stripe webhook verification or SSLCommerz `validateOrder` validation.

## Deployment (Vercel)

1. Import `client` as its own Vercel project (independent git repository).
2. Add every variable from `.env.example` to Vercel project settings.
3. Set `BETTER_AUTH_URL` to the deployed Vercel origin and `NEXT_PUBLIC_API_URL` to the deployed Render API origin.
4. Set `CLIENT_URL` and `AUTH_BASE_URL` on the Render server to the deployed Vercel origin.
5. Add the Vercel Google callback URL to Google Cloud Console if OAuth is enabled.
6. Redeploy after changing environment variables, then verify sign-in, role-based redirects, booking, slot management, admin verification, uploads and payment callbacks.

## Notes

- Sample doctors are seeded with `isSample: true`, and all sample testimonials, statistics, advisory members and partner centers are explicitly labelled as sample content.
- `npm run build` can run before host environment variables exist, but a real production server requires `MONGODB_URI`, `BETTER_AUTH_SECRET` and `NEXT_PUBLIC_API_URL`.
- Better Auth generates string UUIDs so the client and Express API share consistent `users._id` values.

