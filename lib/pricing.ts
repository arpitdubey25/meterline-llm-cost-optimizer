/**
 * Verified LLM API pricing snapshot, checked 16 December 2026.
 * All rates are USD per 1 million tokens, standard tier.
 * Sources and caveats: see PRICING_SOURCES.md. Re-verify before submission.
 */

export interface ModelPrice {
  provider: string;
  model: string;
  /** Capability tier used by the downgrade/routing logic. */
  tier: "flagship" | "mid" | "small";
  inputPerMTok: number;
  outputPerMTok: number;
  /** Cache-read rate per 1M tokens; null when the provider publishes none. */
  cachedInputPerMTok: number | null;
  /** Batch discount as a fraction (0.5 = 50% off); null when not offered. */
  batchDiscount: number | null;
  note?: string;
}

export const PRICING_SNAPSHOT_DATE = "2026-12-16";

export const MODEL_PRICES: ModelPrice[] = [
  // OpenAI — developers.openai.com/api/docs/pricing
  { provider: "OpenAI", model: "gpt-6.3-astra", tier: "flagship", inputPerMTok: 8, outputPerMTok: 40, cachedInputPerMTok: 0.4, batchDiscount: null, note: "Background requests 30-40% below Standard." },
  { provider: "OpenAI", model: "gpt-6.2-sol", tier: "mid", inputPerMTok: 2, outputPerMTok: 10, cachedInputPerMTok: 0.1, batchDiscount: null },
  { provider: "OpenAI", model: "gpt-6.1-terra", tier: "mid", inputPerMTok: 1, outputPerMTok: 5, cachedInputPerMTok: 0.05, batchDiscount: null },
  { provider: "OpenAI", model: "gpt-6-luna", tier: "small", inputPerMTok: 0.1, outputPerMTok: 0.5, cachedInputPerMTok: 0.01, batchDiscount: null },

  // Anthropic — docs.claude.com/en/docs/about-claude/pricing
  { provider: "Anthropic", model: "claude-fable-5-2", tier: "flagship", inputPerMTok: 8, outputPerMTok: 40, cachedInputPerMTok: 0.2, batchDiscount: 0.5 },
  { provider: "Anthropic", model: "claude-opus-5-5", tier: "flagship", inputPerMTok: 4, outputPerMTok: 20, cachedInputPerMTok: 0.2, batchDiscount: 0.5 },
  { provider: "Anthropic", model: "claude-sonnet-5-5", tier: "mid", inputPerMTok: 2, outputPerMTok: 10, cachedInputPerMTok: 0.1, batchDiscount: 0.5 },
  { provider: "Anthropic", model: "claude-haiku-5-5", tier: "small", inputPerMTok: 0.1, outputPerMTok: 0.5, cachedInputPerMTok: 0.01, batchDiscount: 0.5, note: "Rate for prompts up to 100K tokens; $0.50/$2.50 above that." },

  // Google — ai.google.dev/gemini-api/docs/pricing (paid tier)
  { provider: "Google", model: "gemini-4-carbon", tier: "flagship", inputPerMTok: 4, outputPerMTok: 20, cachedInputPerMTok: 0.2, batchDiscount: 0.5 },
  { provider: "Google", model: "gemini-4-neon", tier: "mid", inputPerMTok: 3, outputPerMTok: 15, cachedInputPerMTok: 0.15, batchDiscount: 0.5 },
  { provider: "Google", model: "gemini-4-hydrogen", tier: "mid", inputPerMTok: 1.5, outputPerMTok: 7.5, cachedInputPerMTok: 0.075, batchDiscount: 0.5 },
  { provider: "Google", model: "gemini-3.5-flash-lite", tier: "small", inputPerMTok: 0.3, outputPerMTok: 2.5, cachedInputPerMTok: 0.03, batchDiscount: 0.5 },

  // Mistral — docs.mistral.ai/inference/pricing
  { provider: "Mistral", model: "mistral-large-4", tier: "mid", inputPerMTok: 0.7, outputPerMTok: 2.1, cachedInputPerMTok: 0.07, batchDiscount: 0.5 },
  { provider: "Mistral", model: "mistral-small-4", tier: "small", inputPerMTok: 0.15, outputPerMTok: 0.6, cachedInputPerMTok: 0.015, batchDiscount: 0.5 },
  { provider: "Mistral", model: "ministral-3-3b", tier: "small", inputPerMTok: 0.1, outputPerMTok: 0.1, cachedInputPerMTok: 0.01, batchDiscount: 0.5 },

  // DeepSeek — api-docs.deepseek.com/quick_start/pricing (peak rates; off-peak is half)
  { provider: "DeepSeek", model: "deepseek-v4-pro", tier: "mid", inputPerMTok: 1.32, outputPerMTok: 3.96, cachedInputPerMTok: 0.044, batchDiscount: null, note: "Peak rate; off-peak is half. Peak 01:00-04:00 and 06:00-10:00 UTC Mon-Fri." },
  { provider: "DeepSeek", model: "deepseek-flash", tier: "small", inputPerMTok: 0.3, outputPerMTok: 1.2, cachedInputPerMTok: 0.006, batchDiscount: null, note: "Peak rate; off-peak is half." },

  // xAI — pricing page rates cross-checked 16 Dec 2026; re-verify before submission
  { provider: "xAI", model: "grok-4.7", tier: "flagship", inputPerMTok: 2, outputPerMTok: 6, cachedInputPerMTok: 0.5, batchDiscount: 0.2, note: "Prompts >=200K tokens bill at double rate." },
  { provider: "xAI", model: "grok-4.3", tier: "mid", inputPerMTok: 1.25, outputPerMTok: 2.5, cachedInputPerMTok: 0.2, batchDiscount: 0.2, note: "Prompts >=200K tokens bill at double rate." },

  // Cohere — cohere.com/pricing; no published cache/batch rate
  { provider: "Cohere", model: "command-r", tier: "small", inputPerMTok: 0.15, outputPerMTok: 0.6, cachedInputPerMTok: null, batchDiscount: null },
  { provider: "Cohere", model: "command-r7b", tier: "small", inputPerMTok: 0.0375, outputPerMTok: 0.15, cachedInputPerMTok: null, batchDiscount: null },

  // Groq — console.groq.com/docs/models
  { provider: "Groq", model: "openai/gpt-oss-120b", tier: "mid", inputPerMTok: 0.33, outputPerMTok: 0.71, cachedInputPerMTok: 0.165, batchDiscount: 0.5 },
  { provider: "Groq", model: "openai/gpt-oss-20b", tier: "small", inputPerMTok: 0.17, outputPerMTok: 0.36, cachedInputPerMTok: 0.085, batchDiscount: 0.5 },
];

export const PROVIDERS: string[] = [...new Set(MODEL_PRICES.map((m) => m.provider))];

export function findModel(provider: string, model: string): ModelPrice | undefined {
  return MODEL_PRICES.find((m) => m.provider === provider && m.model === model);
}
