# Tests

Run with `npm test` (Node's built-in test runner, no test framework
dependency). Typecheck with `npm run typecheck`, production build with
`npm run build`. CI runs all three on every push
(`.github/workflows/ci.yml`).

Status at 17 December 2026: **16 tests, all passing**; typecheck and
`next build` clean.

## tests/pricing.test.ts (3 tests)

- At least six providers are covered (assignment minimum).
- Every model has positive input/output rates; cache-read rate is below
  the input rate where published; batch discount is a sane fraction.
- Spot-checks of encoded rates against `PRICING_SOURCES.md` so the data
  file and the source document cannot silently drift apart.

## tests/engine.test.ts (9 tests)

- Base cost math: per-million-token rates applied to monthly volume.
- **No double-counting invariant:** downgrade + routing + caching + batch
  + Meterline savings exactly equal current − final cost.
- Downgrade never drops below the user's quality tier.
- Routing applies only above small quality.
- No invented savings: a provider with no published cache/batch rate
  (Cohere) yields exactly zero caching/batch saving, leaving only the
  Meterline discount.
- Meterline 20% is taken on the post-lever remainder (applied last).
- Workload totals, annual savings, and high/low verdict thresholds
  (>$1,000/mo high, <$50/mo low).
- Invalid input (share > 1, negative volume, unknown model) throws
  instead of silently pricing nonsense.
- Top-3 options are the three cheapest models at the quality tier, in
  order.

## tests/intake-guard.test.ts (4 tests)

- Intake JSON schema-validates into workload lines; unknown models,
  empty extraction, and non-JSON throw (the API turns that into the
  manual-form fallback).
- Rate limiter blocks after the max hits in its window.
- Daily spend cap refuses reservations beyond the cap.

## Smoke-tested against the production build (17 Dec 2026)

- `/api/intake` without a key returns `fallback: true` with a clear
  message; `/api/report` creates a shareable `/r/[id]` page; the OG
  image renders as a 1200x630 PNG; `/api/lead` saves a valid lead
  (`emailSent: false` without a mail key) and rejects a bad email.
- Lighthouse mobile (local): Performance 83/96/99 over three runs
  (shared-CPU variance), Accessibility 100, Best Practices 100.
  Re-check on the deployed URL before submission.
