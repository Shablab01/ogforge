# 01 — Business Case

- **Owner:** `[MANAGER]`
- **Status:** Milestone 2 Signed Off (MVP Built & 100% Validated) — Handed off to `[DEPLOYER]` (HITL Checkpoint #2)
- **Last Updated:** 2026-12-08
- **Recommended Venture:** **OGForge** — Dynamic Open Graph & Social Card Studio + Edge API

---

## 1. Ideation: 5 Viable Micro-Business Candidates

1. **OGForge — Dynamic Open Graph & Social Card Studio + API**
   - *Concept:* A browser-based visual studio + single-URL dynamic image API (`GET /api/og?template=...&title=...`) that lets SaaS founders, technical writers, and indie devs design 1200×630 social preview cards once and generate them on the fly (or batch-export from CSV) without maintaining headless browsers or manually editing Figma files.
   - *Monetization:* Freemium + Pro ($12/mo or $79/yr, plus optional $39 Founder Pass launch offer).

2. **FrameCraft — SaaS Screenshot & Product Hunt Gallery Beautifier**
   - *Concept:* 100% client-side visual editor that turns raw app screenshots into polished launch assets (browser frames, callout annotations, redaction blur, Product Hunt 1270×760 gallery packs, saved Brand Kits).
   - *Monetization:* Free basic exports; $29 one-time Pro unlock (or $9/mo for cloud Brand Kits & bulk export).

3. **LaunchGate — Embeddable Viral Waitlist & Pre-Launch Validation Widget**
   - *Concept:* Drop-in `<script>` widget and hosted micro-page for pre-launch email capture, referral-driven queue jumping, 1-question willingness-to-pay polls, and webhook/CSV exports.
   - *Monetization:* Free (1 project, 100 signups, "Powered by" badge); Pro $15/mo or $39 per launch pack.

4. **TermsKit — Stack-Aware Legal Page Generator for Indie SaaS**
   - *Concept:* Guided stack checklist (Stripe, Supabase, Vercel, PostHog, OpenAI, etc.) that deterministically generates tailored Privacy Policy, Terms of Service, Cookie Notice, and Refund Policy pages in Markdown, HTML, or hosted URLs.
   - *Monetization:* $29 one-time per product ($59 unlimited products).

5. **PulsePing — Dead-Simple Cron Job & Endpoint Uptime Monitor**
   - *Concept:* Heartbeat "dead man's switch" URLs for cron jobs, GitHub Actions, and serverless tasks plus HTTP uptime checks with instant Discord, Slack, Telegram, and Email alerts + public status page.
   - *Monetization:* Free (3 monitors); Pro $9/mo (50 monitors, 1-min intervals, custom status page).

---

## 2. Evaluation & Scoring Matrix

Each criterion is scored from **1 (worst)** to **10 (best)**. Maximum score: **40**.

| # | Idea | Time-to-MVP | Monetization Clarity | Distribution Ease | Technical Feasibility | Total |
|---|------|:-----------:|:--------------------:|:-----------------:|:---------------------:|:-----:|
| **1** | **OGForge (Dynamic OG Studio + API)** | **8** | **9** | **9** | **9** | **35 / 40** |
| 2 | FrameCraft (Screenshot & Gallery Beautifier) | 8 | 8 | 8 | 9 | 33 / 40 |
| 3 | LaunchGate (Viral Waitlist Widget) | 8 | 8 | 9 | 8 | 33 / 40 |
| 4 | TermsKit (Stack-Aware SaaS Legal Generator) | 9 | 8 | 7 | 9 | 33 / 40 |
| 5 | PulsePing (Cron & Uptime Monitor) | 7 | 9 | 7 | 6 | 29 / 40 |

### Why **OGForge** Wins
- **Instant "Aha!" Moment (Zero Signup Friction):** The homepage itself is a live OG card playground. Visitors type a headline, pick a preset, and immediately see a production-ready 1200×630 card + copy-paste `<meta>` snippet.
- **Clear, Recurring Value:** Manual social cards are a recurring chore for every blog post, changelog entry, docs page, and programmatic SEO page. A cached dynamic URL removes that chore forever.
- **High-Margin, Low-Maintenance Architecture:** Edge/serverless SVG-to-PNG rendering (e.g., Satori / Resvg) runs in <50ms without Puppeteer/Chromium, and aggressive CDN caching (`s-maxage`) keeps compute costs near $0 even at tens of thousands of requests.
- **Built-In Organic Distribution:** High-intent SEO ("OG image generator", "dynamic open graph image API"), strong developer community appeal (Show HN, Product Hunt, r/webdev, r/SaaS, X `#buildinpublic`), and subtle free-tier watermarking/attribution.

---

## 3. Selected Business Case: OGForge

### Problem
Social preview images (Open Graph / Twitter cards) dramatically impact link click-through rates on X, LinkedIn, Slack, Discord, and iMessage. Yet solo founders, indie SaaS teams, and technical bloggers either:
1. Ship broken/missing default previews,
2. Waste 15–30 minutes in Figma/Canva for every new post or release, or
3. Struggle to maintain brittle headless-browser screenshot pipelines.

### Solution
**OGForge** combines a clean visual template designer with an instant, CDN-cached dynamic image URL API and a CSV batch exporter:
- **Interactive Studio (No Signup Required):** Pick from high-converting SaaS/Blog/Docs/Changelog templates, customize colors, logo, badge, title, and subtitle, and preview across X, LinkedIn, and Slack card mockups.
- **Dynamic URL API:** Save a template and embed a single `<meta property="og:image" content="https://.../api/og/..." />` URL with query parameters (signed or key-scoped) so every new page automatically gets a crisp, on-brand OG image.
- **Batch CSV Exporter (Pro):** Upload a CSV of page titles/descriptions and download a ZIP of ready-to-upload 1200×630 PNGs for static sites or programmatic SEO.

### Target Audience
1. **Primary:** Indie SaaS founders, solo developers, and micro-agencies shipping web apps, blogs, and changelogs (Next.js, Astro, Remix, WordPress, Ghost).
2. **Secondary:** Technical writers, newsletter operators (Substack, Beehiiv), and growth marketers running programmatic SEO landing pages.

### MVP Scope (v1 — Strictly Revenue-Focused)
- **In Scope:**
  - Public interactive OG Card Studio on `/` with 6 polished, responsive templates (SaaS Hero, Technical Blog, Changelog Release, Product Launch, Minimal Quote, Docs Page).
  - Live social preview toggle (X/Twitter, LinkedIn, Slack/Discord).
  - Free instant PNG export (with subtle corner watermark) + copy-paste HTML/Next.js `<meta>` tags.
  - User authentication, saved templates dashboard, and API key / template ID management.
  - Edge/serverless dynamic image rendering endpoint (`/api/og`) with CDN cache headers and usage metering.
  - Pro CSV batch generator (download ZIP of PNGs).
  - Payment checkout integration (Stripe or Lemon Squeezy — gated at HITL Checkpoint #2).
- **Out of Scope for v1 (Defer until revenue validates demand):**
  - Arbitrary drag-and-drop freeform canvas editor (use curated, high-taste parameterized templates instead).
  - Video/GIF generation.
  - Team seats, SSO, or enterprise SLA tiers.

### Monetization Model
| Tier | Price | Included Features | Upgrade Trigger |
|------|-------|-------------------|-----------------|
| **Free** | \$0 | Interactive studio, 6 templates, manual PNG downloads (subtle watermark), 50 dynamic API renders/mo | Watermark removal, custom brand logo, batch CSV, higher API volume |
| **Pro Monthly** | \$12 / month | Unlimited watermark-free downloads, custom logo/brand presets, 10,000 dynamic API renders/mo, CSV batch ZIP exporter, priority templates | Ongoing dynamic URL usage across active sites |
| **Pro Annual** | \$79 / year (~45% off) | Everything in Pro Monthly | Annual savings for established blogs/SaaS |
| **Founder Pass (Launch Promo)** | \$39 one-time | Unlimited watermark-free Studio & CSV batch exports + 1,000 dynamic API renders/mo (capped launch cohort of 50) | Low-friction impulse purchase for indie devs who dislike subscriptions |

*Unit Economics Target:* >92% gross margin (CDN-cached SVG/PNG rendering + lightweight serverless DB + payment processing fees ~3–5%).

### Key Risks & Mitigations
- **Risk: Abuse / hotlinking of dynamic image API.**
  - *Mitigation:* Enforce domain allowlist or HMAC-signed query parameters + strict per-plan monthly quotas + aggressive CDN caching.
- **Risk: Commoditized free OG generators.**
  - *Mitigation:* Differentiate on taste (genuinely modern 2026 SaaS typography/templates), zero-config dynamic API URLs, live multi-platform social previewer, and CSV batch export for programmatic SEO.
- **Risk: Font/rendering edge cases (emojis, long titles, CJK).**
  - *Mitigation:* Clamp/auto-scale text lengths, bundle reliable open-source fonts (e.g., Inter / JetBrains Mono), and test overflow cases during Planner QA.

---

## 4. Key Performance Indicators (KPIs)

### North Star Metric
- **Monthly Net Revenue (MRR + One-Time Passes)**

### Funnel & Operational Targets (First 90 Days Post-Launch)
| Metric | Day 30 Target | Day 90 Target |
|--------|:-------------:|:-------------:|
| Unique Landing Page Visitors | 1,500 | 8,000 |
| Playground Activation Rate (generates ≥1 card) | ≥ 45% | ≥ 50% |
| Free Account Signups | 150 | 800 |
| Paying Customers (Pro or Founder Pass) | 10 | 50 |
| Cumulative Net Revenue | \$250+ | \$1,200+ |
| P95 Dynamic API Render Latency (uncached) | < 350ms | < 250ms |
| Infrastructure Monthly Cost | < \$20 | < \$35 |

---

## 5. Handoff & Next Steps

- **HITL Checkpoint #1:** **APPROVED** by human operator on `2026-12-08`.
- **Milestone 1 (`Plan Approved`):** Signed off by `[MANAGER]` on `2026-12-08`.
- **Milestone 2 (`MVP Validated`):** Signed off by `[MANAGER]` on `2026-12-08` after `[PLANNER]` verified `T1`–`T6` (`15/15` unit tests, `tsc --noEmit`, `next build`, and live HTTP/PNG smoke test).
- **Current Gate:** Handed off to `[DEPLOYER]` — **Paused at HITL Checkpoint #2** in `04_OPS_AND_SUPPORT.md` awaiting hosting, domain, and Stripe credentials before production deployment.
