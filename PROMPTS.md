# Prompts

Status at 17 December 2026: **wired up** in `app/api/intake/route.ts`
(prompt lives in `lib/intake.ts`, identical to below). It activates when
`METERLINE_LLM_API_KEY` is set (any OpenAI-compatible endpoint via
`METERLINE_LLM_BASE_URL`/`METERLINE_LLM_MODEL`); without a key, on timeout,
on invalid JSON, or when rate/spend caps hit, the API returns
`fallback: true` and the UI shows a clear message with the manual form
fully working. Extracted lines load into the editable form with a
review notice before the user trusts the audit.

## Design rules

- The LLM only converts free text into structured workload lines. It never
  does cost math and never recommends models; `lib/engine.ts` does that
  deterministically.
- Output must be JSON validated against the `WorkloadLine` schema before
  use. Extracted/inferred fields are shown to the user for review/editing
  before any calculation.
- On LLM failure, timeout, or invalid JSON, the user lands on the manual
  form with a clear message. Nothing breaks.
- Input is length-capped and rate-limited per IP, with a hard daily spend
  cap on the API key (documented in `ARCHITECTURE.md`).

## Intake prompt (v1, shipped)

System:

> You convert a plain-English description of an LLM workload into
> structured JSON. Reply with JSON only, no prose, matching this shape:
> {"lines":[{"provider":string,"model":string,"requestsPerMonth":number,
> "avgInputTokens":number,"avgOutputTokens":number,
> "taskType":"chat|coding|summarization|classification|extraction|reasoning|other",
> "quality":"flagship|mid|small","repeatedPrefixShare":number,
> "batchableShare":number}]}
> Rules: provider/model must come from the allowed list given below; if the
> user does not name a model, pick the provider's mid-tier model and set
> quality "mid". Shares are fractions between 0 and 1; default
> repeatedPrefixShare 0.3 and batchableShare 0.2 when unstated. Convert
> vague volumes ("a few hundred thousand calls") to a round number. Never
> invent prices or savings. If the text describes no LLM workload, return
> {"lines":[]}.

User message: the visitor's free-text description, plus the allowed
provider/model list generated from `lib/pricing.ts` so the model can only
name models the engine can price.

## Why so constrained

A cost audit lives or dies on trust. A fluent paragraph from an LLM that
quietly invents a price would destroy the product; a boring JSON extractor
with a schema, a review step, and a manual fallback keeps every number
traceable to a dated source.
