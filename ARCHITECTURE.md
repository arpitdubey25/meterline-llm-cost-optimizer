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
- `tests/` — 12 unit tests (pricing + engine), including the
  no-double-counting invariant. See `TESTS.md`.
- `.github/workflows/ci.yml` — install, typecheck, test, build on every push.

## Still planned

- Plain-English intake: LLM extracts structured lines (schema-validated,
  user reviews before calculating), manual-form fallback on any failure.
  Prompt in `PROMPTS.md`. The LLM never does cost math.
- Email lead capture API with rate limiting, input caps, daily spend cap.
- Shareable `/r/[id]` result page: public version strips email/company,
  dynamic OG image with the savings figure.

## Guardrails

- No login, no paywall: the audit itself is the lead magnet.
- Lead capture and intake endpoints get rate limits and spend caps so a
  public URL cannot run up an unbounded bill.
- Every number shown to a user traces back to `lib/pricing.ts` and a dated
  source in `PRICING_SOURCES.md`.
