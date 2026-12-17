# Metrics

What to measure after launch, written 17 December 2026. No data yet —
the tool is not deployed; this is the instrumentation plan.

## North star

**Qualified audits per week**: completed audits showing >$1,000/month
savings. That is the population Meterline can actually sell to; raw
traffic is vanity by comparison.

## Funnel metrics

- Landing → audit started (first line edited)
- Audit started → results viewed
- Results viewed → email captured
- Email captured → call booked (high-savings segment)
- Report link shared (public URL opened by a second visitor)

## Product metrics

- Median current spend and median savings % across audits (sanity: if
  median savings is near zero, targeting is wrong; if it is absurdly
  high, the engine or inputs are wrong)
- Lever mix: which savings lever dominates (tells us what to build/sell
  next — routing gateway vs capacity)
- Provider mix of audited workloads
- Intake usage vs manual form, and intake fallback rate (LLM failure /
  invalid JSON) — target fallback < 5%

## Guardrail metrics

- Intake API spend per day vs the hard cap; alert at 80%
- Rate-limit hits per IP (abuse signal)
- Pricing snapshot age; re-verify when any provider changes list prices
  or monthly, whichever comes first
- Lighthouse mobile: Performance ≥85, Accessibility ≥90,
  Best Practices ≥90

## What would change my mind

If most audits land in the <$50/month "already efficient" bucket, the
audience is wrong or providers have already compressed prices — pivot
targeting before building more features. If email capture is high but
calls do not book, the offer, not the tool, is the problem.
