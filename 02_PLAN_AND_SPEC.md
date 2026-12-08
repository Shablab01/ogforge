# 02 — Plan & Technical Specification

- **Owner:** `[PLANNER]`
- **Status:** Plan Approved by `[MANAGER]` (Milestone 1) — Proceeding to `[BUILDER]`
- **Venture:** **OGForge** — Dynamic Open Graph & Social Card Studio + Edge API
- **Last Updated:** 2026-12-08

---

## 1. Architecture & Tech Stack

### Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript) + React 19
- **Styling:** Tailwind CSS v3.4 (`postcss` + `autoprefixer`) + `lucide-react` icons
- **Validation & Packaging:** `zod` for schema validation, `jszip` for client-side batch ZIP export
- **OG PNG Rendering:** `ImageResponse` from `next/og` (`runtime = 'nodejs'`) — zero Puppeteer/Chromium, zero native binary compilation, works offline and in serverless/container deployments
- **Persistence:** Clean repository abstraction in `src/lib/store.ts` backed by file-based JSON storage (`process.env.OGFORGE_DATA_DIR || path.join(process.cwd(), 'data')`) with Windows-safe atomic writes (easily swappable to Postgres/Supabase during deployment)
- **Auth & URL Security:** Native Node `crypto` (`scryptSync` + `timingSafeEqual` password hashing, HMAC-SHA256 `HttpOnly` session cookies, HMAC-SHA256 signed dynamic OG URLs so API keys are never exposed in public HTML `<meta>` tags)
- **Payments:** Stripe Checkout REST API (`https://api.stripe.com/v1/checkout/sessions`) + HMAC-SHA256 verified `/api/billing/webhook`, plus non-production `BILLING_MODE=demo` simulator for QA prior to HITL Checkpoint #2
- **Testing:** `vitest` + `tsc --noEmit` + `next build` + live HTTP smoke test

### Data Model (`src/lib/store.ts`)
- **User:** `{ id, email, passwordHash, plan ('free' | 'pro_monthly' | 'pro_annual' | 'founder_pass'), signingSecret, apiKey, stripeCustomerId?, createdAt }`
- **SavedTemplate:** `{ id ('tpl_...'), userId, name, params: OgCardParams, allowUnsignedPublic: boolean, createdAt, updatedAt }`
- **UsageRecord:** Keyed by `${userId}:${YYYY-MM}` → `{ renders: number }`
- **ProcessedWebhookEvent:** Idempotency set of processed Stripe event IDs

### API Contract
- `GET /api/og` — Renders 1200×630 PNG via `ImageResponse`. Supports public preview params (`template`, `title`, `subtitle`, `badge`, `domain`, `author`, `accent`, `theme`, `logo`, `download=1`) and saved template rendering (`templateId`, `sig` or `key` or owner session, or `allowUnsignedPublic`). Enforces monthly plan quotas (`429` when exceeded) and watermark rules (`free` has watermark; paid plans are watermark-free).
- `POST /api/auth/register` — Creates user (password ≥ 8 chars), sets `ogforge_session` `HttpOnly` cookie.
- `POST /api/auth/login` — Verifies credentials, sets `ogforge_session` `HttpOnly` cookie.
- `POST /api/auth/logout` — Clears `ogforge_session` cookie.
- `GET /api/auth/me` — Returns safe user profile, plan limits, and current month render usage.
- `POST /api/auth/rotate-secret` — Rotates `signingSecret` and `apiKey`.
- `GET, POST /api/templates` — Lists/creates saved templates (enforces per-plan template cap).
- `GET, PATCH, DELETE /api/templates/[id]` — Owner-only read/update/delete.
- `POST /api/templates/[id]/sign` — Generates an HMAC-signed `/api/og` URL and `<meta>` snippets for given overrides.
- `POST /api/billing/checkout` — Creates Stripe Checkout Session (or `demo` upgrade in non-prod when `BILLING_MODE=demo`; `503` when Stripe keys are not yet configured).
- `POST /api/billing/webhook` — Verifies `stripe-signature` HMAC (`t=...,v1=...`) and idempotently upgrades user plan on `checkout.session.completed`.

### Security Model
1. Passwords hashed with random 16-byte salt + `crypto.scryptSync`, verified with `crypto.timingSafeEqual`.
2. Session cookie signed with HMAC-SHA256 (`APP_SECRET`), `HttpOnly`, `SameSite=Lax`, `Path=/`.
3. Public `<meta property="og:image">` URLs use canonicalized query parameter HMAC-SHA256 signatures (`sig`, 24-hex truncation) tied to the owner's `signingSecret`—never exposing secret API keys in HTML.
4. Stripe webhooks verify timestamp tolerance (300s) and `v1` HMAC-SHA256 signature via `crypto.timingSafeEqual`.

---

## 2. Atomic Tasks & Acceptance Criteria

- [x] **T1 — Project Scaffold & Base Configuration**
  - *Deliverables:* `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `.env.example`, `src/app/layout.tsx`, `src/app/globals.css`.
  - *Acceptance Criteria:*
    1. All dependencies install cleanly via `npm install`.
    2. `npm run typecheck` passes with 0 errors.
    3. `.env.example` documents all required env vars (`APP_SECRET`, `NEXT_PUBLIC_APP_URL`, `BILLING_MODE`, `STRIPE_*`).

- [x] **T2 — Template Engine & Dynamic PNG Edge API (`/api/og`)**
  - *Deliverables:* `src/lib/templates.ts`, `src/lib/og-renderer.tsx`, `src/app/api/og/route.ts`, `src/lib/templates.test.ts`.
  - *Acceptance Criteria:*
    1. All 6 templates (`saas-hero`, `tech-blog`, `changelog`, `product-launch`, `minimal-quote`, `docs-page`) exist with presets and dark/light themes.
    2. `parseOgParams` gracefully clamps long strings and rejects invalid hex colors without throwing.
    3. `renderOgCardElement` uses Satori-safe inline styles (`display: 'flex'` on multi-child containers) and renders a subtle `"Made with OGForge"` watermark when `watermark: true`.
    4. `/api/og` returns `image/png` (1200×630) with CDN `Cache-Control` headers and optional `Content-Disposition: attachment` when `download=1`.
    5. `npm test` and `npm run typecheck` pass.

- [x] **T3 — Store, Auth, Saved Templates, Signed URLs & Quota Metering**
  - *Deliverables:* `src/lib/plans.ts`, `src/lib/store.ts`, `src/lib/auth.ts`, `/api/auth/*`, `/api/templates/*`, updated `/api/og/route.ts`, `src/lib/auth.test.ts`, `src/lib/store.test.ts`.
  - *Acceptance Criteria:*
    1. Plan limits match `01_BUSINESS_CASE.md` (`free`: 50 renders/mo + watermark, `founder_pass`: 1,000/mo + no watermark + CSV, `pro_monthly`/`pro_annual`: 10,000/mo + no watermark + CSV).
    2. `store.ts` persists safely using `OGFORGE_DATA_DIR` with atomic write + Windows fallback.
    3. Signed template URLs verify canonical params and reject tampered `sig` with `403`, missing templates with `404`, and exceeded monthly quotas with `429`.
    4. `npm test` and `npm run typecheck` pass.

- [x] **T4 — Public Interactive OG Card Studio & Social Previewer (`/`)**
  - *Deliverables:* `src/components/Navbar.tsx`, `src/components/OgPreviewCanvas.tsx`, `src/components/StudioWorkbench.tsx`, `src/app/page.tsx`.
  - *Acceptance Criteria:*
    1. `/` renders the live OG Studio immediately above the fold with zero signup required.
    2. Users can switch between all 6 templates, edit copy/theme/accent/brand mark, and toggle previews (`Canvas`, `X / Twitter`, `LinkedIn`, `Slack`).
    3. Users can download PNGs, copy HTML `<meta>` / Next.js `Metadata` snippets, or save as a dynamic template (redirecting/linking to `/register` with `localStorage` draft preservation if logged out).
    4. `npm run typecheck` and `npm run build` pass.

- [x] **T5 — Auth Pages, Dashboard & Pro CSV Batch Exporter (`/login`, `/register`, `/dashboard`, `/batch`)**
  - *Deliverables:* `src/lib/csv.ts`, `src/lib/csv.test.ts`, `/login`, `/register`, `/dashboard` (`DashboardClient.tsx`), `/batch` (`BatchExporterClient.tsx`).
  - *Acceptance Criteria:*
    1. CSV parser handles quoted fields, escaped quotes, headers, sample CSV, and filename slugification.
    2. `/login` and `/register` authenticate users and redirect to `/dashboard`.
    3. `/dashboard` displays plan badge, monthly usage bar, masked API key/signing secret with copy & rotate, saved templates, interactive signed URL builder, unsigned public toggle, and delete action.
    4. `/batch` previews up to 100 parsed CSV rows, lets Pro/Founder Pass users generate & download `ogforge-batch.zip` via `jszip`, and shows a clean upgrade CTA for Free/logged-out users.
    5. `npm test`, `npm run typecheck`, and `npm run build` pass.

- [x] **T6 — Pricing Page, Stripe-Ready Billing & Full MVP Verification (`/pricing`, `/api/billing/*`)**
  - *Deliverables:* `src/lib/billing.ts`, `src/lib/billing.test.ts`, `/api/billing/checkout`, `/api/billing/webhook`, `/pricing` (`PricingClient.tsx`).
  - *Acceptance Criteria:*
    1. Stripe webhook verifier validates `t=...,v1=...` signatures with tolerance and `timingSafeEqual`; `handleStripeEvent` processes `checkout.session.completed` idempotently.
    2. `/api/billing/checkout` creates Stripe Checkout sessions when configured, upgrades in non-prod `BILLING_MODE=demo`, or returns clean `503` when unconfigured.
    3. `/pricing` displays all 4 tiers cleanly and handles checkout states gracefully.
    4. Final QA suite passes: `npm test`, `npm run typecheck`, `npm run build`, and live `next start` HTTP smoke test verifying all routes, all 6 template PNG magic bytes, signed URL usage increment, and `403` on tampered signatures.

- [x] **T7 — Editorial Human-Crafted Redesign (All Pages & OG Templates)**
  - *Deliverables:* Restyled `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/Navbar.tsx`, `src/lib/templates.ts`, `src/lib/og-renderer.tsx`, `src/lib/templates.test.ts`, `src/components/OgPreviewCanvas.tsx`, `src/components/StudioWorkbench.tsx`, `src/app/page.tsx`, `src/components/PricingClient.tsx`, `src/components/BatchExporterClient.tsx`, `src/components/DashboardClient.tsx`, `src/app/login/page.tsx`, `src/app/register/page.tsx`.
  - *Acceptance Criteria:*
    1. Zero purple/indigo gradients, zero neon glows, zero glassmorphism, zero floating orbs, and zero 3-column icon-in-a-circle grids across the UI and OG templates.
    2. Restrained editorial palette (`#F8F7F4` paper, `#FFFFFF` surface, `#141413` ink, `#E2DFD7` hairlines, `#C8431B` single accent) paired with Newsreader + Inter + JetBrains Mono typography.
    3. Asymmetric editorial layouts and concise founder-voice copy with zero AI buzzwords and zero emojis.
    4. `npm test`, `npm run typecheck`, `npm run build`, and browser visual verification pass cleanly.

- [x] **T8 — Editorial Dark Mode Default & Mobile Web Compatibility**
  - *Deliverables:* Updated semantic dark tokens (`#111110` canvas, `#191817` surface, `#141413` mat, `#2C2B28` rule, `#F3F1EC` ink, `#DC5528` accent), mobile navigation drawer in `Navbar`, default dark hero preset, and responsive mobile web layouts across all routes (`/`, `/batch`, `/pricing`, `/dashboard`, `/login`, `/register`).
  - *Acceptance Criteria:*
    1. UI defaults to editorial dark mode while preserving zero purple/indigo gradients, zero neon glows, zero glassmorphism, and zero emojis/buzzwords.
    2. Zero horizontal overflow (`scrollWidth <= innerWidth`) on `390x844` mobile viewports, accessible mobile menu drawer, touch-friendly targets (`>=42px`), and `text-base sm:text-sm` form inputs.
    3. `npm test` (15/15), `npm run typecheck`, `npm run build`, and desktop + mobile browser verification pass cleanly.

- [x] **T9 — Paddle Billing Migration (Israel MoR) & Bulletproof Render Build**
  - *Deliverables:* Updated `package.json` (build dependencies in `dependencies`), `next.config.mjs` (replacing `next.config.ts`), `render.yaml`, `.env.example`, `src/lib/store.ts`, `src/lib/billing.ts`, `/api/billing/checkout`, `/api/billing/webhook`, `src/lib/billing.test.ts`, `src/lib/store.test.ts`, `04_OPS_AND_SUPPORT.md`.
  - *Acceptance Criteria:*
    1. `npm ci && npm run build` succeeds even when `NODE_ENV=production` on Render (build deps in `dependencies` + `next.config.mjs`).
    2. Billing uses **Paddle Billing API v1** (`POST /transactions`, `Paddle-Signature: ts=...;h1=...` HMAC-SHA256 verification over `${ts}:${rawBody}`, idempotent `transaction.completed` webhook handler).
    3. `npm test`, `npm run typecheck`, `npm run build` pass cleanly and are pushed to `origin main`.

---

## 3. Manager Milestone Stamp
- **Milestone 1 (`Plan Approved`):** Approved by `[MANAGER]` on `2026-12-08`. `[BUILDER]` is authorized to execute `T1` through `T6` sequentially with `[PLANNER]` validation after each task.
