# Architecture

Draft written 16 December 2026 (day 1 of the build); updated as the app grows.

## Stack choice and why

- **Next.js (App Router) + TypeScript + React** — one codebase covers the
  public marketing/results pages, server API routes (lead capture,
  plain-English intake), and dynamic Open Graph images for shareable result
  URLs. No separate backend to deploy or keep awake.
- **Vercel** for hosting — free tier, instant deploys from GitHub, edge
  rendering for the shareable pages.
- **Plain TypeScript cost engine in `lib/`** — the money math must be
  deterministic and testable. Keeping it framework-free means unit tests run
  in milliseconds and the same code powers the UI, the shareable URL, and
  the OG preview numbers, so they can never disagree.

## Shape (updated 17 December 2026)

- `lib/pricing.ts` — verified provider/model rates (snapshot dated
  2026-12-16; sources in `PRICING_SOURCES.md`).
- `lib/engine.ts` — deterministic cost engine. Levers apply in fixed order
  (downgrade → routing 70/30 → caching → batch → Meterline −20% last), each
  only on the remaining cost, so savings never double-count. Top-3 options
  per line; high/low verdicts at $1,000 / $50 per month.
- `app/page.tsx` + `app/optimizer.tsx` — multi-line workload form (eight
  providers, state persisted in localStorage) and results: headline spend,
  lever chart, per-line recommendation with reason.
- `tests/` — 16 unit tests (pricing, engine, intake validation, guards), including the
  no-double-counting invariant. See `TESTS.md`.
- `.github/workflows/ci.yml` — install, typecheck, test, build on every push.

- `app/api/intake/route.ts` + `lib/intake.ts` — plain-English intake.
  LLM extracts structured lines (schema-validated against known models,
  user reviews/edits in the form), manual-form fallback on no key /
  timeout / invalid JSON / caps. 2,000-char input cap, 10 req/hour/IP,
  hard daily spend cap (`INTAKE_DAILY_USD_CAP`, default $5, reserved per
  call before the request). Prompt in `PROMPTS.md`; LLM never does math.
- `app/api/lead/route.ts` — email lead capture (email + optional
  company/role/spend band), 10/hour/IP. Stored via Upstash Redis REST in
  production (`UPSTASH_REDIS_REST_*`), local `.data/` file in dev, plus
  optional `LEAD_WEBHOOK_URL`. Report link emailed via Resend when
  `RESEND_API_KEY` is set; otherwise the API honestly returns
  `emailSent: false` and the share link is shown on screen.
- `app/api/report/route.ts` + `app/r/[id]/` — shareable result URL.
  Server re-runs the engine to validate; public page and dynamic OG
  image (1200x630, savings figure, Twitter card) never contain
  email/company. 30 reports/hour/IP.
- `lib/guard.ts` — in-memory rate limit + daily spend reservation
  (per-instance on serverless; caps are conservative for that reason).
- Lighthouse (mobile, local production build, 17 Dec 2026): Performance
  83/96/99 across three runs (shared-CPU variance; TBT-bound),
  Accessibility 100, Best Practices 100. Re-check on the deployed URL.

## Guardrails

- No login, no paywall: the audit itself is the lead magnet.
- Lead capture and intake endpoints get rate limits and spend caps so a
  public URL cannot run up an unbounded bill.
- Every number shown to a user traces back to `lib/pricing.ts` and a dated
  source in `PRICING_SOURCES.md`.
