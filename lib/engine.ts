/**
 * Deterministic LLM cost engine for Meterline.
 *
 * No LLM is involved in the money math. Every rate comes from
 * lib/pricing.ts (snapshot 2026-12-16, sources in PRICING_SOURCES.md).
 *
 * Savings levers are applied in a fixed order, each one only on the cost
 * that remains after the previous levers, so the same dollar is never
 * counted twice:
 *
 *   1. Downgrade  - cheapest model that still meets the quality tier
 *   2. Routing    - easy share of requests to the cheapest small model
 *   3. Caching    - repeated-prefix input tokens at the cache-read rate
 *   4. Batch      - batchable share at the provider's batch discount
 *   5. Meterline  - flat 20% committed-capacity discount, applied last
 *
 * Invariant (unit-tested): currentCost - finalCost ===
 *   downgrade + routing + caching + batch + meterline savings.
 */

import { MODEL_PRICES, findModel, type ModelPrice } from "./pricing.ts";

export type QualityTier = "flagship" | "mid" | "small";
export type TaskType =
  | "chat"
  | "coding"
  | "summarization"
  | "classification"
  | "extraction"
  | "reasoning"
  | "other";

export interface WorkloadLine {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  /** Minimum capability tier this workload needs. */
  quality: QualityTier;
  /** Share of input tokens that are a repeated prefix (0..1). */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24h for batch pricing (0..1). */
  batchableShare: number;
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  meterline: number;
}

export interface ModelOption {
  provider: string;
  model: string;
  tier: QualityTier;
  /** Base monthly cost on this model, before caching/batch/Meterline. */
  monthlyCost: number;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPrice;
  recommendedModel: ModelPrice;
  currentCost: number;
  finalCost: number;
  savings: LeverSavings;
  totalSavings: number;
  topOptions: ModelOption[];
  reason: string;
}

export interface AuditResult {
  lines: LineResult[];
  currentMonthly: number;
  optimizedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: LeverSavings;
  /** "high" > $1,000/mo savings, "low" < $50/mo, otherwise "medium". */
  verdict: "high" | "medium" | "low";
}

/** Share of requests assumed easy enough for a small model when routing. */
export const ROUTING_EASY_SHARE = 0.7;
export const METERLINE_DISCOUNT = 0.2;

const TIER_RANK: Record<QualityTier, number> = { small: 0, mid: 1, flagship: 2 };

/** Sane upper bounds for a public no-login tool (same caps as intake). */
export const MAX_REQUESTS_PER_MONTH = 1_000_000_000;
export const MAX_AVG_TOKENS = 2_000_000;

const QUALITY_TIERS: QualityTier[] = ["flagship", "mid", "small"];
const TASK_TYPES: TaskType[] = [
  "chat", "coding", "summarization", "classification",
  "extraction", "reasoning", "other",
];

function clampShare(value: number, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${field} must be between 0 and 1, got ${value}`);
  }
  return value;
}

function validateLine(line: WorkloadLine): void {
  // Enum checks matter server-side: an unknown quality tier would rank
  // against undefined and crash instead of failing with a clear error.
  if (!QUALITY_TIERS.includes(line.quality)) {
    throw new Error(`quality must be flagship, mid or small, got ${line.quality}`);
  }
  if (!TASK_TYPES.includes(line.taskType)) {
    throw new Error(`taskType is not a known task type, got ${line.taskType}`);
  }
  for (const [field, value, max] of [
    ["requestsPerMonth", line.requestsPerMonth, MAX_REQUESTS_PER_MONTH],
    ["avgInputTokens", line.avgInputTokens, MAX_AVG_TOKENS],
    ["avgOutputTokens", line.avgOutputTokens, MAX_AVG_TOKENS],
  ] as const) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > max) {
      throw new Error(`${field} must be a number between 0 and ${max}, got ${value}`);
    }
  }
  clampShare(line.repeatedPrefixShare, "repeatedPrefixShare");
  clampShare(line.batchableShare, "batchableShare");
}

/**
 * Turn untrusted JSON (e.g. a POST body) into a WorkloadLine, keeping only
 * the known fields. Anything else the caller sent — an email, a company
 * name, arbitrary junk — is dropped, so a stored public report can never
 * carry personal data smuggled inside a line object.
 */
export function sanitizeWorkloadLine(raw: unknown, index: number): WorkloadLine {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`lines[${index}] must be an object`);
  }
  const l = raw as Record<string, unknown>;
  const line: WorkloadLine = {
    id: `line-${index + 1}`,
    provider: typeof l.provider === "string" ? l.provider.trim().slice(0, 60) : "",
    model: typeof l.model === "string" ? l.model.trim().slice(0, 80) : "",
    requestsPerMonth: l.requestsPerMonth as number,
    avgInputTokens: l.avgInputTokens as number,
    avgOutputTokens: l.avgOutputTokens as number,
    taskType: l.taskType as TaskType,
    quality: l.quality as QualityTier,
    repeatedPrefixShare: l.repeatedPrefixShare as number,
    batchableShare: l.batchableShare as number,
  };
  validateLine(line);
  if (!findModel(line.provider, line.model)) {
    throw new Error(`Unknown model: ${line.provider}/${line.model}`);
  }
  return line;
}

/** Base monthly cost of a line's token volume on one model. */
export function baseCost(line: WorkloadLine, model: ModelPrice): number {
  const inputMTok = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputMTok = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  return inputMTok * model.inputPerMTok + outputMTok * model.outputPerMTok;
}

/** Models meeting the quality tier, cheapest first for this line's volume. */
export function rankedOptions(line: WorkloadLine): ModelOption[] {
  return MODEL_PRICES.filter((m) => TIER_RANK[m.tier] >= TIER_RANK[line.quality])
    .map((m) => ({
      provider: m.provider,
      model: m.model,
      tier: m.tier,
      monthlyCost: baseCost(line, m),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

function cheapestSmall(line: WorkloadLine): ModelPrice {
  const smalls = MODEL_PRICES.filter((m) => m.tier === "small");
  return smalls.reduce((best, m) => (baseCost(line, m) < baseCost(line, best) ? m : best));
}

export function auditLine(line: WorkloadLine): LineResult {
  validateLine(line);
  const currentModel = findModel(line.provider, line.model);
  if (!currentModel) {
    throw new Error(`Unknown model: ${line.provider}/${line.model}`);
  }

  const currentCost = baseCost(line, currentModel);
  const options = rankedOptions(line);
  const topOptions = options.slice(0, 3);

  // 1. Downgrade: cheapest model meeting the quality tier, but never
  //    recommend a switch that costs more than staying.
  const cheapest = findModel(options[0].provider, options[0].model)!;
  const recommendedModel = options[0].monthlyCost < currentCost ? cheapest : currentModel;
  let remaining = baseCost(line, recommendedModel);
  const downgrade = currentCost - remaining;

  // 2. Routing: easy share to the cheapest small model. Only when the
  //    quality tier is above small; the hard share stays on the
  //    recommended model. Incremental saving on what remains.
  let routing = 0;
  let routedSmall: ModelPrice | null = null;
  if (line.quality !== "small") {
    routedSmall = cheapestSmall(line);
    const routedCost =
      (1 - ROUTING_EASY_SHARE) * remaining +
      ROUTING_EASY_SHARE * baseCost(line, routedSmall);
    if (routedCost < remaining) {
      routing = remaining - routedCost;
      remaining = routedCost;
    } else {
      routedSmall = null;
    }
  }

  // 3. Caching: repeated-prefix input tokens move from the input rate to
  //    the cache-read rate, weighted across the routed mix. Providers
  //    with no published cache rate contribute zero — never invented.
  const inputMTok = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const repeatedMTok = inputMTok * line.repeatedPrefixShare;
  const cacheSavingFor = (model: ModelPrice, share: number): number =>
    model.cachedInputPerMTok === null
      ? 0
      : share * repeatedMTok * (model.inputPerMTok - model.cachedInputPerMTok);
  const caching = routedSmall
    ? cacheSavingFor(recommendedModel, 1 - ROUTING_EASY_SHARE) +
      cacheSavingFor(routedSmall, ROUTING_EASY_SHARE)
    : cacheSavingFor(recommendedModel, 1);
  remaining -= caching;

  // 4. Batch: discount on the batchable share of what remains, using the
  //    recommended model's provider batch terms.
  const batch =
    recommendedModel.batchDiscount === null
      ? 0
      : remaining * line.batchableShare * recommendedModel.batchDiscount;
  remaining -= batch;

  // 5. Meterline committed-capacity discount, flat 20%, always last.
  const meterline = remaining * METERLINE_DISCOUNT;
  remaining -= meterline;

  const savings: LeverSavings = { downgrade, routing, caching, batch, meterline };
  const totalSavings = currentCost - remaining;

  const reason =
    recommendedModel === currentModel
      ? `${currentModel.provider} ${currentModel.model} is already the cheapest model at ${line.quality} quality; savings come from routing, caching, batch and Meterline capacity.`
      : `Switch ${currentModel.provider} ${currentModel.model} to ${recommendedModel.provider} ${recommendedModel.model}: cheapest model that still meets ${line.quality} quality for this token mix.`;

  return {
    line,
    currentModel,
    recommendedModel,
    currentCost,
    finalCost: remaining,
    savings,
    totalSavings,
    topOptions,
    reason,
  };
}

export function auditWorkload(lines: WorkloadLine[]): AuditResult {
  const results = lines.map(auditLine);
  const leverTotals: LeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    meterline: 0,
  };
  let currentMonthly = 0;
  let optimizedMonthly = 0;
  for (const r of results) {
    currentMonthly += r.currentCost;
    optimizedMonthly += r.finalCost;
    for (const key of Object.keys(leverTotals) as (keyof LeverSavings)[]) {
      leverTotals[key] += r.savings[key];
    }
  }
  const monthlySavings = currentMonthly - optimizedMonthly;
  return {
    lines: results,
    currentMonthly,
    optimizedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverTotals,
    verdict: monthlySavings > 1000 ? "high" : monthlySavings < 50 ? "low" : "medium",
  };
}
