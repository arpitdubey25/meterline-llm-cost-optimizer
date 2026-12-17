import { MODEL_PRICES, findModel } from "./pricing.ts";
import type { QualityTier, TaskType, WorkloadLine } from "./engine.ts";
const TASKS: TaskType[] = ["chat","coding","summarization","classification","extraction","reasoning","other"];
const QUALITY: QualityTier[] = ["flagship","mid","small"];
export const INTAKE_MAX_CHARS = 2000;
export const INTAKE_SYSTEM_PROMPT = `You convert a plain-English description of an LLM workload into structured JSON. Reply with JSON only, no prose, matching {"lines":[{"provider":string,"model":string,"requestsPerMonth":number,"avgInputTokens":number,"avgOutputTokens":number,"taskType":"chat|coding|summarization|classification|extraction|reasoning|other","quality":"flagship|mid|small","repeatedPrefixShare":number,"batchableShare":number}]}. Provider/model must come from the allowed list. If no model named, pick the provider mid-tier model, quality "mid". Shares 0..1, defaults repeatedPrefixShare 0.3 batchableShare 0.2. Never invent prices. No workload => {"lines":[]}.`;
export function allowedModelsText(): string {
  return MODEL_PRICES.map((m) => `${m.provider}/${m.model} (${m.tier})`).join(", ");
}
function num(v: unknown, field: string, max: number): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) throw new Error(`Invalid ${field}`);
  return v;
}
/** Schema-validate LLM output. Throws on anything unusable -> manual fallback. */
export function parseIntakeJson(raw: string): WorkloadLine[] {
  const text = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  const data = JSON.parse(text) as { lines?: unknown };
  if (!Array.isArray(data.lines) || data.lines.length === 0 || data.lines.length > 10) throw new Error("No workload lines extracted");
  return data.lines.map((entry, i) => {
    const l = entry as Record<string, unknown>;
    const provider = String(l.provider ?? ""); const model = String(l.model ?? "");
    if (!findModel(provider, model)) throw new Error(`Unknown model ${provider}/${model}`);
    const taskType = TASKS.includes(l.taskType as TaskType) ? (l.taskType as TaskType) : "other";
    const quality = QUALITY.includes(l.quality as QualityTier) ? (l.quality as QualityTier) : "mid";
    return {
      id: `intake-${i + 1}`, provider, model,
      requestsPerMonth: Math.round(num(l.requestsPerMonth, "requestsPerMonth", 1e9)),
      avgInputTokens: Math.round(num(l.avgInputTokens, "avgInputTokens", 2e6)),
      avgOutputTokens: Math.round(num(l.avgOutputTokens, "avgOutputTokens", 2e6)),
      taskType, quality,
      repeatedPrefixShare: num(l.repeatedPrefixShare ?? 0.3, "repeatedPrefixShare", 1),
      batchableShare: num(l.batchableShare ?? 0.2, "batchableShare", 1),
    };
  });
}
