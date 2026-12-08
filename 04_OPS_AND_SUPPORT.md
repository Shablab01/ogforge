# 04 — Operations, Deployment & Customer Support

- **Owner:** `[DEPLOYER]`
- **Status:** Pushed to GitHub (`omerfogel123-eng/ogforge`) — Ready for 1-Click Render Blueprint Deploy (Stripe Pending)
- **Last Updated:** 2026-12-09
- **Venture:** **OGForge**

---

## 1. Deployment Readiness & Environment Status

- **MVP Build Status:** Verified (`npm test` 15/15 passed, `npm run typecheck` passed, `npm run build` passed across all 17 routes, live `next start` HTTP + PNG smoke test passed).
- **Local Preview Command:**
  ```powershell
  npm run dev
  ```
  (Serves the full interactive studio, API, dashboard, CSV batch exporter, and pricing page at `http://localhost:3000`.)
- **Live Production URL:** *Pending HITL Checkpoint #2 (hosting & domain approval)*

---

## 2. Required Production Environment Variables

Configure these in the hosting provider's secrets manager before deploying:

| Variable | Required | Purpose |
|---|---|---|
| `APP_SECRET` | Yes | 32+ byte random secret for HMAC-SHA256 `HttpOnly` session cookies |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical production URL (e.g. `https://ogforge.dev`) for signed links & Stripe redirects |
| `STRIPE_SECRET_KEY` | Yes (for paid plans) | Stripe live/test secret key (`sk_live_...` or `sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Yes (for paid plans) | Stripe signing secret (`whsec_...`) for `/api/billing/webhook` |
| `STRIPE_PRICE_PRO_MONTHLY` | Yes (for paid plans) | Stripe Price ID for Pro Monthly (\$12/mo) |
| `STRIPE_PRICE_PRO_ANNUAL` | Yes (for paid plans) | Stripe Price ID for Pro Annual (\$79/yr) |
| `STRIPE_PRICE_FOUNDER_PASS` | Yes (for paid plans) | Stripe one-time Price ID for Founder Pass (\$39) |
| `OGFORGE_DATA_DIR` | Optional | Persistent disk directory for `ogforge.json` (default: `./data`) |
| `BILLING_MODE` | Keep unset in prod | Non-prod only (`demo` enables local QA upgrades without Stripe) |

---

## 3. Selected Hosting Target (Render via GitHub)

- **Hosting Choice:** **Render** Web Service (`render.yaml` Free-tier Blueprint, `$0/month`), deployed **via GitHub repository**.
  - **GitHub Repository:** `https://github.com/omerfogel123-eng/ogforge`
  - **1-Click Render Blueprint Deploy:** `https://render.com/deploy?repo=https://github.com/omerfogel123-eng/ogforge`
  - **Health Check Endpoint:** `/api/health`
  - **Storage Note:** Free tier starts with ephemeral `/tmp/ogforge-data` (`$0/mo`, zero spend upfront). Before onboarding paying subscribers in production, upgrade the Render service to **Starter** with a persistent `/var/data` disk (`OGFORGE_DATA_DIR=/var/data`) or swap `src/lib/store.ts` to Postgres/Supabase so accounts and templates survive container restarts.
- **Domain Strategy:** Launch initially on Render's free `*.onrender.com` subdomain (zero domain spend) until a custom domain is attached.

---

## 4. HITL Checkpoint #2 — Deployment & Stripe Status

1. **Local Preview Approved:** Verified on `http://localhost:3001` (editorial dark mode + mobile `390x844` + desktop `1280x800`).
2. **GitHub Push:** Target `omerfogel123-eng/ogforge` (`main` branch).
3. **Stripe:** Pending user setup (app runs cleanly with Stripe unset; checkout returns informative `503` notice until the 5 `STRIPE_*` keys are added in Render).

---

## 5. Error Logs & Incident Triage

| Timestamp | Severity | Source | Summary / Stack Trace | Resolution / Escalation |
|---|---|---|---|---|
| 2026-12-08 | INFO | `[DEPLOYER]` | Initial deployment readiness check completed. | Awaiting HITL Checkpoint #2 credentials. |
| 2026-12-09 | ERROR (Resolved) | `[DEPLOYER]` | Render build failed: `Error: Cannot find module 'typescript'` when loading `next.config.ts` (`NODE_ENV=production` caused `npm ci` to skip `devDependencies`). | Self-healed in `render.yaml`: removed global `NODE_ENV=production` and updated `buildCommand` to `npm ci --include=dev && npm run build`. |

---

## 6. Customer Support Queue

| Ticket ID | User Email | Category | Summary | Status | Owner |
|---|---|---|---|---|---|
| — | — | — | *No tickets yet (pre-launch).* | — | `[DEPLOYER]` |
