# Model Tiers

How models are grouped for downgrade and routing decisions. Written
17 December 2026; tiers are judgment calls, documented so they can be
challenged, not hidden inside the engine.

## The three tiers

- **Flagship** — the provider's strongest general model, the one teams
  reach for when quality is the constraint: complex reasoning, hard coding,
  long-context work where a wrong answer is expensive.
- **Mid** — the workhorse tier: strong general quality at a fraction of
  flagship price; right default for production chat, summarization, and
  most coding assistance.
- **Small** — fast, cheap models for classification, extraction, routing,
  and high-volume simple tasks where a flagship is wasted money.

## Assignment (pricing snapshot 2026-12-16)

| Tier | Models |
|---|---|
| Flagship | OpenAI gpt-6.3-astra; Anthropic claude-fable-5-2, claude-opus-5-5; Google gemini-4-carbon |
| Mid | OpenAI gpt-6.2-sol, gpt-6.1-terra; Anthropic claude-sonnet-5-5; Google gemini-4-neon, gemini-4-hydrogen; Mistral mistral-large-4; DeepSeek deepseek-v4-pro; xAI grok-4.7*, grok-4.3; Groq openai/gpt-oss-120b |
| Small | OpenAI gpt-6-luna; Anthropic claude-haiku-5-5; Google gemini-3.5-flash-lite; Mistral mistral-small-4, ministral-3-3b; DeepSeek deepseek-flash; Cohere command-r, command-r7b; Groq openai/gpt-oss-20b |

\* grok-4.7 is priced like a mid model ($2/$6) despite being xAI's top
model; it is classified flagship in `lib/pricing.ts` by capability, and the
engine simply finds it cheap for that tier. Tier is about capability, not
price — that gap is exactly the saving the audit exists to surface.

## How tiers are used

- **Downgrade:** the cheapest model whose tier is at or above the quality
  the user says the workload needs. The engine never recommends dropping
  below the stated quality.
- **Routing:** when quality is above small, 70% of requests are assumed
  "easy" and routed to the cheapest small model; 30% stay. The 70/30 split
  is a stated assumption shown to the user, not a measured fact about
  their traffic.
- **Task type** is collected for context and future refinement; today the
  quality tier, not the task label, drives the math. Saying otherwise
  would be decoration.

## Basis and limits

Tier placement follows each provider's own positioning (flagship / balanced
/ fast-cheap) in the official pricing and model docs read on
16 December 2026 (see `PRICING_SOURCES.md`), cross-checked against the
price gaps between a provider's own models. No independent benchmark was
run for this assignment; public leaderboards change weekly and a
benchmark score is not the same as "good enough for your workload", which
is why the user picks the quality tier and the audit shows its work.
Before submission, tier placement will be re-checked against provider docs
alongside the price re-verification.
