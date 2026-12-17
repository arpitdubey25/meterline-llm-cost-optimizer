# Retro

Interim retro written 17 December 2026 (day 3 of 6). A final retro will
replace this before submission on 21 December.

## What is going well

- Pricing research first, code second: eight providers verified on
  official pages on day 1 means the engine never had to guess a number.
- The cost engine is deterministic, framework-free, and unit-tested,
  including the no-double-counting invariant. The money math is the part
  that must be right, and it is provably consistent.
- Honesty as a feature: dated sources, zero invented cache/batch savings
  for providers without published rates, an "already efficient" verdict.
  This is both the right product call and the safest assignment call.

## What is hard

- **Customer conversations.** The hardest requirement is not technical:
  finding three people who pay for LLM APIs and getting 10–15 minutes
  with each, inside six days, as a final-year student whose contacts
  mostly use free tiers. Outreach is out; replies are not in my control.
  No conversations will be invented, whatever the cost.
- Scope vs calendar: six MVP features plus thirteen documents in six
  days, alongside exams approaching in January. The plan sequences
  engine → UI → intake → lead capture/share → polish, and cuts bonuses
  first.

## Decisions I would revisit

- Starting the repo locally instead of on GitHub on day 1: pushing needs
  my account setup done carefully (correct email so commits attribute to
  me), but every local-only day is a day the public history does not
  show. Push as soon as the account is ready.
- Tier classification by provider positioning rather than benchmarks:
  defensible and documented in `MODEL_TIERS.md`, but a reviewer may want
  benchmark backing; re-check before submission if time allows.

## Next

Plain-English intake with schema validation and manual fallback, then
lead capture + shareable result URLs with OG images, then deploy,
Lighthouse pass, price re-verification, and final documents.
