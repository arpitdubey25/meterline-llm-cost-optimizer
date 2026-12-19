# Meterline — LLM Cost Optimizer

Live: https://meterline-llm-cost-optimizer-five.vercel.app

A free, public, no-login web app that shows teams what their LLM workload
really costs and where the savings are: model downgrades, prompt caching,
batch processing, and routing — plus a flat 20% Meterline discount applied
last, with no double-counting between levers.

> Status: feature-complete locally (17 December 2026): multi-line workload
> form, deterministic cost engine, results page, plain-English intake with
> manual fallback, email lead capture, shareable result URLs with dynamic
> OG images. Still to come before submission: GitHub push, live deployment
> (env vars in `.env.example`), and the three real customer conversations.
> This README will be completed with the live URL before submission.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # pricing + engine unit tests
npm run build   # production build
```

## Stack

- Next.js (App Router) + TypeScript + React
- Deterministic cost engine in `lib/` (unit-tested, no UI dependency)
- Deployed on Vercel; lead capture via API routes with abuse/spend limits
- Shareable result URLs with dynamic Open Graph previews

## Pricing data

Rates for eight providers (OpenAI, Anthropic, Google, Mistral, DeepSeek,
xAI, Cohere, Groq) were verified on 16 December 2026. See
[`PRICING_SOURCES.md`](./PRICING_SOURCES.md) for sources and caveats, and
[`BUILD_LOG.md`](./BUILD_LOG.md) for the day-wise build record.
