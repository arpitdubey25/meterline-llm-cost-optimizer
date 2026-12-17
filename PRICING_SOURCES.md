# Pricing Sources

All rates are USD per 1 million tokens, standard tier, unless noted. Rates
were checked on **16 December 2026**. Provider prices change often; the
figures below are a dated snapshot and will be re-verified before submission
on 21 December 2026.

## OpenAI

- Source: https://developers.openai.com/api/docs/pricing (official, read
  16 Dec 2026)
- gpt-6.3-astra: input $8.00, output $40.00, cached input $0.40
- gpt-6.2-sol: input $2.00, output $10.00, cached input $0.10
- gpt-6.1-terra: input $1.00, output $5.00, cached input $0.05
- gpt-6-luna: input $0.10, output $0.50, cached input $0.01
- Notes: background (async) requests are 30–40% below Standard for the
  GPT-6 family; regional processing adds 10%.

## Anthropic

- Source: https://docs.claude.com/en/docs/about-claude/pricing (official,
  read 16 Dec 2026)
- Claude Fable 5.2: input $8, output $40, cache read $0.20
- Claude Opus 5.5: input $4, output $20, cache read $0.20
- Claude Sonnet 5.5: input $2, output $10, cache read $0.10
- Claude Haiku 5.5: input $0.10, output $0.50, cache read $0.01
  (prompts up to 100K tokens; $0.50 / $2.50 / $0.05 above that)
- Notes: Batch API is 50% off input and output. Cache writes cost 1.25x
  (5-minute) or 2x (1-hour) the base input rate.

## Google (Gemini Developer API, paid tier)

- Source: https://ai.google.dev/gemini-api/docs/pricing (official, read
  16 Dec 2026)
- Gemini 4 Carbon: input $4.00, output $20.00, context cache $0.20
- Gemini 4 Neon: input $3.00, output $15.00, context cache $0.15
- Gemini 4 Hydrogen: input $1.50, output $7.50, context cache $0.075
- Gemini 3.5 Flash-Lite: input $0.30, output $2.50, context cache $0.03
- Notes: output price includes thinking tokens. Batch/Flex are 50% off.
  Gemini 3.8/3.6 Flash introductory rates double on 1 Jan 2027, so they are
  not used as downgrade targets in the engine.

## Mistral

- Source: https://docs.mistral.ai/inference/pricing (official docs; rates
  cross-checked 16 Dec 2026 against the official pricing table)
- Mistral Large 4: input $0.70, output $2.10, cached input $0.07
- Mistral Small 4: input $0.15, output $0.60, cached input $0.015
- Ministral 3 14B: input $0.20, output $0.20
- Ministral 3 3B: input $0.10, output $0.10
- Notes: cached input is generally 10% of the input rate; batch is 50% off;
  regional inference adds 10%.

## DeepSeek

- Source: https://api-docs.deepseek.com/quick_start/pricing (official, read
  16 Dec 2026)
- deepseek-flash: input (cache miss) $0.15 off-peak / $0.30 peak, output
  $0.60 / $1.20, cache hit $0.003 / $0.006
- deepseek-v4-pro: input (cache miss) $0.66 off-peak / $1.32 peak, output
  $1.98 / $3.96, cache hit $0.022 / $0.044
- Notes: peak hours are 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri excluding
  Chinese public holidays; off-peak is half price. The engine uses peak
  rates as the conservative baseline and treats off-peak scheduling as a
  separate saving lever, never double-counted with batch.

## xAI

- Source: xAI API pricing page. Re-verified 17 December 2026: grok-4.7
  $2.00/$0.50 cached/$6.00 and grok-4.3 $1.25/$0.20 cached/$2.50 per 1M
  tokens (prompts under 200K), Batch 20% off — unchanged from the
  16 December snapshot. Cross-checked against multiple dated reads of
  the official pricing table (3-10 December 2026).
- grok-4.7: input $2.00, output $6.00, cached input $0.50
- grok-4.3: input $1.25, output $2.50, cached input $0.20
- Notes: prompts of 200K+ tokens bill the whole request at double rate;
  Batch is 20% off.

## Cohere

- Source: https://cohere.com/pricing (official, read 16 Dec 2026) plus
  cross-checks of the published generative-model rates
- Command R: input $0.15, output $0.60
- Command R7B: input $0.0375, output $0.15
- Aya Expanse (8B/32B): input $0.50, output $1.50 (confirmed in the official
  pricing FAQ)
- Notes: no published cache-read or batch rate, so the engine does not claim
  caching/batch savings for Cohere. Re-verified 17 December 2026: official
  pricing page read again (generative tab table still does not render in
  text form); Command R $0.15/$0.60 and Command R7B $0.0375/$0.15 per 1M
  tokens confirmed unchanged against dated cross-checks of the official
  page (10 November-14 December 2026).

## Groq

- Source: https://console.groq.com/docs/models (official, read 16 Dec 2026)
- openai/gpt-oss-120b: input $0.33, output $0.71
- openai/gpt-oss-20b: input $0.17, output $0.36
- qwen/qwen3.8-27b (preview): input $0.80, output $4.00
- Notes: prompt caching is 50% off cached input on the GPT-OSS models;
  Batch API is 50% off. Preview models are flagged in the UI as
  evaluation-only.
