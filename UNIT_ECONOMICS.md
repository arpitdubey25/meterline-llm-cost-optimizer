# Unit Economics

Back-of-envelope economics for Meterline, written 17 December 2026. All
figures are stated assumptions for planning, not measured data.

## What Meterline sells

- Committed-use LLM API capacity at a flat 20% below list (the discount
  the optimizer applies last), bought wholesale in volume.
- A routing gateway that sends each request to the cheapest model meeting
  the quality bar.

Revenue model assumption: Meterline keeps a spread between its wholesale
cost and the 20%-off-list price. If wholesale is ~30% below list and the
customer pays 20% below list, gross margin ≈ 10% of the customer's list
spend. On a $2,000/month workload that is ~$200/month gross profit per
customer before infrastructure.

## Cost of the free tool

- Hosting: Vercel free tier at launch; ~$20/month when traffic grows.
- Plain-English intake: one small-model call per audit, hard-capped.
  At ~1,000 tokens in/out on a small model this is well under $0.01 per
  audit; the daily spend cap (target ≤ $5/day) bounds worst case.
- Email: transactional sends only, fractions of a cent each.
- So a completed audit costs roughly a cent; a captured lead with
  >$1,000/month savings is worth orders of magnitude more.

## Break-even sketch

- Fixed costs at launch: ~$20–50/month.
- One converted mid-size customer (~$200/month gross profit) covers the
  tool's running costs several times over.
- Therefore the tool does not need mass traffic; it needs a small number
  of high-savings audits. That is why the funnel qualifies hard
  (>$1,000/month → call) instead of chasing raw signups.

## Risks

- Provider price cuts compress the wholesale spread; the dated pricing
  snapshot must be refreshed or the audit loses trust.
- Customers can self-serve the downgrade/caching/batch savings for free;
  Meterline must sell the committed discount and routing convenience, not
  the information.
- Abuse of the free intake endpoint — handled with rate limits, input
  caps, and the daily spend cap.
