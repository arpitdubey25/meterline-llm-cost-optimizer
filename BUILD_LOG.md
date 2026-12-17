# Build Log

One entry per day for the assignment window (15–21 December 2026). Entries are
written on the day they describe; hours are honest approximations, not
backdated or invented.

## 2026-12-15

- Hours worked: ~1
- Read the Credex assignment PDF (via the Internshala chat) and understood the
  deliverable: a free, public, no-login "LLM Cost Optimizer" for the fictional
  company Meterline, with a public GitHub repo, a live deployed URL, commits on
  at least five distinct calendar days, and a fixed set of Markdown files.
- Wrote a day-wise plan for 15–21 December (build starts after the HCLTech test
  on 16 December; 19 December kept light; submit well before the
  21 December 11:59 PM IST deadline).
- Identified the hardest requirement early: three real customer conversations
  with people who pay for an LLM API/AI tool. No conversations have happened
  yet and none will be invented. Drafted an outreach message to send to real
  people.
- No code written today.

## 2026-12-16

- Hours worked: ~1.5 (so far today; entry will be corrected if more work is
  done later today)
- Morning was taken by the HCLTech campus test; Credex work started in the
  afternoon.
- Chose the stack: Next.js (App Router) + TypeScript + React, deployed on
  Vercel. Reasons: one codebase for the public pages, API routes for lead
  capture and plain-English intake, dynamic Open Graph images for shareable
  result URLs, and a free deploy tier. Deterministic cost engine in plain
  TypeScript under `lib/` so it can be unit-tested without the UI.
- Set up the local repository structure (`app/`, `lib/`, `tests/`, CI workflow
  skeleton). The repo is local for now; it will be pushed to a public GitHub
  repo under my own account before submission.
- Researched current LLM API pricing for eight providers (OpenAI, Anthropic,
  Google, Mistral, DeepSeek, xAI, Cohere, Groq) and recorded sources and
  access dates in `PRICING_SOURCES.md`. Encoded the verified rates in
  `lib/pricing.ts` with a first sanity test.
- Still open: the three real customer conversations (outreach draft ready to
  send), the cost engine itself (17 December), and re-verifying the xAI and
  Cohere rates on their official pages before submission.

## 2026-12-17

- Hours worked: ~1 (so far today; entry will be corrected if more work is
  done later today)
- Built the deterministic cost engine (`lib/engine.ts`): per-line current
  cost from published per-token rates, then savings levers in fixed order —
  downgrade to the cheapest model meeting the quality tier, routing 70% of
  requests to the cheapest small model (above small quality only), prompt
  caching on the repeated-prefix share, batch discount on the batchable
  share, and the flat 20% Meterline discount last. Each lever applies only
  to what remains, so savings never double-count; providers with no
  published cache/batch rate (Cohere) contribute exactly zero there.
- Added engine tests (`tests/engine.test.ts`): 12 tests total across pricing
  and engine, all passing, including the no-double-counting invariant and
  invalid-input rejection. Typecheck and production build are clean.
- Built the workload form and results page (`app/optimizer.tsx`): multi-line
  form across all eight providers (provider/model, requests, input/output
  tokens, task type, quality tier, repeated-prefix and batchable shares),
  form state persisted across reloads, headline current vs optimized spend,
  monthly/annual savings, lever chart, per-line recommendation with reason
  and top-3 options, and honest verdicts (>$1,000/month surfaces the
  Meterline call; <$50/month says the setup is already efficient).
- Wrote the remaining required documents as honest interim versions:
  `MODEL_TIERS.md`, `TESTS.md`, `PROMPTS.md` (intake designed, not yet
  wired), `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`,
  interim `RETRO.md`, and `CUSTOMER_CONVERSATIONS.md` (status: outreach
  posted 16 December, no conversations yet, none invented).
- Still open: plain-English intake, email lead capture with abuse/spend
  limits, shareable result URLs with OG images, GitHub push and Vercel
  deploy (needs my account approval), Lighthouse pass, xAI/Cohere price
  re-verification, and the three real customer conversations.
