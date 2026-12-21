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

- Hours worked: ~3 total today (morning build + afternoon completion
  and design-polish passes, same calendar day)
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
- Completion pass later today: wired the plain-English intake
  (`/api/intake`, schema-validated, review-in-form, manual fallback on
  no key/timeout/invalid JSON, 2,000-char cap, 10/hour/IP, $5/day hard
  spend cap), email lead capture (`/api/lead`, Upstash-in-prod/local
  file storage, Resend email when configured, honest `emailSent:false`
  otherwise), and shareable `/r/[id]` reports with dynamic OG image and
  Twitter card (public version has no personal data). Smoke-tested all
  three APIs plus the OG PNG (1200x630) against the production build;
  fixed an OG text-node bug found by that test. Tests now 16/16.
- Re-verified xAI and Cohere rates (17 Dec): unchanged — grok-4.7
  $2.00/$0.50/$6.00, grok-4.3 $1.25/$0.20/$2.50, Batch -20%; Command R
  $0.15/$0.60, Command R7B $0.0375/$0.15, no cache/batch rate. Cohere's
  tabbed table still does not render as text, so this rests on the
  official page plus dated cross-checks, recorded in
  `PRICING_SOURCES.md`.
- Lighthouse mobile on the local production build: Performance
  83/96/99 over three runs (shared-CPU TBT variance), Accessibility 100,
  Best Practices 100. Will re-check on the deployed URL.
- Design polish pass using the Web Design Studio launch-page-strategy
  and scroll-audit skills: hero with one offer and one primary action
  ("Run my free audit"), proof beside the claim (8 providers, pricing
  verified date, deterministic math, honest under-$50 verdict — all
  already-true facts, no invented claims), savings headline highlighted,
  44px touch targets, visible focus rings, skip link, mobile layout
  checked at 390px, and reduced-motion support (no scroll-jacking, no
  heavy 3D; First Load JS unchanged at ~108 kB). Tests 16/16, typecheck
  and production build clean, polished screenshot taken.
- Still open: GitHub push and Vercel deploy with env vars (needs my
  account approval), deployed-URL Lighthouse re-check, and the three
  real customer conversations (none yet, none invented).

## 2026-12-18

- Hours worked: ~0.75
- Hardened the public report endpoint. Reviewing `/api/report` I found it
  stored the request's workload lines exactly as sent: any extra fields a
  caller put inside a line object (an email, a company name) would have
  ended up in the stored public report, and an unknown `quality` value
  would have crashed the engine instead of failing cleanly. Added
  `sanitizeWorkloadLine` in `lib/engine.ts` — only the ten known workload
  fields survive, numbers must be real numbers (not strings), quality and
  task type must be known values, and volumes are capped at the same sane
  bounds the plain-English intake already used (1B requests/month, 2M
  average tokens). The engine's own validation enforces the same rules for
  every caller, not just the API.
- Tests 16 -> 20, all passing: unknown quality/task fail with a clear
  message, over-cap and string-number volumes are rejected, sanitizing
  strips extra fields while pricing identically, and non-object/unknown-
  model lines are refused. Typecheck and production build clean.
- Smoke-tested against the production build: a report POST carrying extra
  `email`/`company` fields created a share link and the stored report
  contains neither field; an invalid `quality: "ultra"` now returns
  HTTP 400 with a readable error instead of a crash.
- Customer conversations: tried to check the Sarvam AI Discord outreach
  for replies today, but this browser has no signed-in Discord session,
  so replies could not be verified either way. No message was sent.
  Still zero conversations, none invented.
- Still open: GitHub push (needs my real GitHub email set so commits
  attribute to me), Vercel deploy with env vars, deployed-URL Lighthouse
  re-check, the three real customer conversations, and real commits on
  19/20 and 21 December for the five-distinct-days rule (commits so far:
  16, 17 and 18 December).

## 19 December 2026
- Re-ran the full test suite: 20/20 passing.
- Customer outreach: posted the 5-question student-assignment survey on the
  OpenAI Developer Community (API category) on 18 December; replies still
  being collected. Indie Hackers new accounts cannot publish yet, so no
  post there. Still zero completed conversations, none invented.
- Pushed to GitHub (public repo) and deployed live on Vercel:
  https://meterline-llm-cost-optimizer-five.vercel.app — live site
  verified loading. No environment variables added yet, so the
  plain-English intake and email capture run in their honest fallback
  modes in production.
- More outreach the same day: the 5-question survey also posted on
  dev.to and Hashnode, and a comment with the same questions on an
  Indie Hackers AI-token-calculator post (new accounts cannot publish
  their own post there).
- Reply check later on 19 December: OpenAI Developer Community post
  still has 0 replies (30 views, 1 like). Sarvam AI Discord could not
  be checked — no signed-in Discord session in this browser, so its
  replies are unverified either way; no login was attempted and no
  message was sent anywhere.
- Still open: three real conversations, environment variables for the
  deployed intake/email features, final commit on 21 December, and
  submitting the assignment form before the 21 December deadline.

## 20 December 2026
- Customer conversations completed: 3 of 3, plus one extra
  (CUSTOMER_CONVERSATIONS.md). All are real message-based exchanges;
  nothing was invented.
- UI polish for clarity: one-click illustrative example presets
  (support chat, coding assistant, document summaries), savings shown
  also as a percentage and as cost per 1,000 requests before/after,
  each savings lever labelled with its share of total savings, a
  copy-link button for share URLs, a disabled "Saving…" state so the
  report cannot be double-submitted, percentage inputs clamped to
  0–100, and mobile layout fixes (single-column form, full-width
  actions, long numbers/links wrap instead of overflowing). The
  shared-report page now highlights the savings card the same way.
- README status corrected to 3 of 3 conversations.
- Design pass from three GitHub design lists (design-resources-for-
  developers, awesome-design-systems, Awesome-Design-Tools): one token
  set with light/dark themes, a "running meter / receipt" identity
  (dark hero with meter-tick ruler, amber accent, mono tabular numbers,
  dashed receipt cards), a 3-step how-it-works strip, a current-vs-
  optimized meter bar, striped animated savings bars with progressbar
  semantics, and contrast-checked colors. No new dependencies, fonts
  or images, so nothing extra can break before the deadline.

## 21 December 2026
- Final-day verification before the 21 December 11:59 PM IST deadline:
  unit tests re-run, 20 of 20 passing; live site
  https://meterline-llm-cost-optimizer-five.vercel.app loading with the
  3-step flow and receipt; GitHub main in sync with local.
- Assignment form was submitted on 20 December evening after review,
  with the GitHub repo and live URL; confirmation received. Customer
  conversations stand at 3 of 3 completed plus one extra, all real
  message-based exchanges (CUSTOMER_CONVERSATIONS.md).
- Commit history spans six distinct days: 16, 17, 18, 19, 20 and
  21 December 2026. No backdating anywhere.
