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

## Planned shape

- `lib/pricing.ts` — verified provider/model rates (snapshot dated
  2026-12-16; sources in `PRICING_SOURCES.md`).
- `lib/engine.ts` (17 Dec) — per-workload-line cost, savings levers
  (downgrade, caching, batch, routing) applied in a fixed order so savings
  never double-count, flat 20% Meterline discount applied last, top-3
  options per line.
- `app/` — workload form (multi-line, ≥6 providers), plain-English intake
  with schema validation and manual fallback, results page with charts,
  email lead capture, shareable `/r/[id]` result page with dynamic OG image.
- `tests/` — engine unit tests, including no-double-counting cases.
- `.github/workflows/ci.yml` — install, typecheck, test, build on every push.

## Guardrails

- No login, no paywall: the audit itself is the lead magnet.
- Lead capture and intake endpoints get rate limits and spend caps so a
  public URL cannot run up an unbounded bill.
- Every number shown to a user traces back to `lib/pricing.ts` and a dated
  source in `PRICING_SOURCES.md`.
