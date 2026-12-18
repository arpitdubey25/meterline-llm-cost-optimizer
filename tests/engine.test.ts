import { test } from "node:test";
import assert from "node:assert/strict";
import {
  auditLine,
  auditWorkload,
  baseCost,
  rankedOptions,
  sanitizeWorkloadLine,
  MAX_REQUESTS_PER_MONTH,
  METERLINE_DISCOUNT,
  type WorkloadLine,
} from "../lib/engine.ts";
import { findModel } from "../lib/pricing.ts";

const flagshipLine: WorkloadLine = {
  id: "l1",
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "flagship",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.4,
};

const close = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-6, `${a} !== ${b}`);

test("base cost uses per-million-token rates", () => {
  const model = findModel("OpenAI", "gpt-6.3-astra")!;
  // 200M input tokens * $8 + 50M output * $40 = 1600 + 2000
  close(baseCost(flagshipLine, model), 3600);
});

test("levers never double-count: savings sum to current - final", () => {
  const r = auditLine(flagshipLine);
  const sum =
    r.savings.downgrade +
    r.savings.routing +
    r.savings.caching +
    r.savings.batch +
    r.savings.meterline;
  close(sum, r.currentCost - r.finalCost);
  close(r.totalSavings, r.currentCost - r.finalCost);
  assert.ok(r.finalCost > 0 && r.finalCost < r.currentCost);
});

test("downgrade respects the quality tier", () => {
  for (const opt of rankedOptions(flagshipLine)) {
    assert.equal(opt.tier, "flagship");
  }
  const r = auditLine(flagshipLine);
  assert.equal(r.recommendedModel.tier, "flagship");
  // Cheapest flagship for this mix is not the $8/$40 model.
  assert.ok(r.savings.downgrade > 0);
});

test("routing only applies above small quality", () => {
  const small = auditLine({ ...flagshipLine, quality: "small" });
  assert.equal(small.savings.routing, 0);
  const flagship = auditLine(flagshipLine);
  assert.ok(flagship.savings.routing > 0);
});

test("no cache/batch savings are invented for providers without rates", () => {
  const cohere: WorkloadLine = {
    id: "l2",
    provider: "Cohere",
    model: "command-r7b",
    requestsPerMonth: 500_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 200,
    taskType: "classification",
    quality: "small",
    repeatedPrefixShare: 0.8,
    batchableShare: 0.9,
  };
  const r = auditLine(cohere);
  // Already the cheapest small model; Cohere publishes no cache/batch rate.
  assert.equal(r.savings.downgrade, 0);
  assert.equal(r.savings.caching, 0);
  assert.equal(r.savings.batch, 0);
  // Only the Meterline discount remains.
  close(r.finalCost, r.currentCost * (1 - METERLINE_DISCOUNT));
});

test("meterline discount is 20% of the post-lever remainder, applied last", () => {
  const r = auditLine(flagshipLine);
  close(r.savings.meterline, (r.finalCost / (1 - METERLINE_DISCOUNT)) * METERLINE_DISCOUNT);
});

test("workload totals and verdicts", () => {
  const big = auditWorkload([flagshipLine]);
  assert.ok(big.monthlySavings > 1000);
  assert.equal(big.verdict, "high");
  close(big.annualSavings, big.monthlySavings * 12);

  const tiny = auditWorkload([
    {
      id: "l3",
      provider: "Cohere",
      model: "command-r7b",
      requestsPerMonth: 1_000,
      avgInputTokens: 500,
      avgOutputTokens: 100,
      taskType: "classification",
      quality: "small",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    },
  ]);
  assert.ok(tiny.monthlySavings < 50);
  assert.equal(tiny.verdict, "low");
});

test("invalid input is rejected, not silently priced", () => {
  assert.throws(() => auditLine({ ...flagshipLine, repeatedPrefixShare: 1.5 }));
  assert.throws(() => auditLine({ ...flagshipLine, requestsPerMonth: -1 }));
  assert.throws(() => auditLine({ ...flagshipLine, model: "no-such-model" }));
});

test("top options are the three cheapest at the quality tier", () => {
  const r = auditLine(flagshipLine);
  assert.equal(r.topOptions.length, 3);
  assert.ok(r.topOptions[0].monthlyCost <= r.topOptions[1].monthlyCost);
  assert.ok(r.topOptions[1].monthlyCost <= r.topOptions[2].monthlyCost);
});

test("unknown quality/task values fail clearly instead of crashing", () => {
  assert.throws(
    () => auditLine({ ...flagshipLine, quality: "ultra" as never }),
    /quality must be flagship, mid or small/,
  );
  assert.throws(
    () => auditLine({ ...flagshipLine, taskType: "poetry" as never }),
    /taskType is not a known task type/,
  );
});

test("absurd volumes above the public-tool caps are rejected", () => {
  assert.throws(() =>
    auditLine({ ...flagshipLine, requestsPerMonth: MAX_REQUESTS_PER_MONTH + 1 }),
  );
  assert.throws(() => auditLine({ ...flagshipLine, avgInputTokens: 3_000_000 }));
  assert.throws(() =>
    auditLine({ ...flagshipLine, requestsPerMonth: "100000" as never }),
  );
});

test("sanitize keeps only known fields, so public reports carry no extras", () => {
  const line = sanitizeWorkloadLine(
    { ...flagshipLine, email: "someone@example.com", company: "Acme", junk: [1, 2] },
    0,
  );
  assert.deepEqual(Object.keys(line).sort(), [
    "avgInputTokens", "avgOutputTokens", "batchableShare", "id", "model",
    "provider", "quality", "repeatedPrefixShare", "requestsPerMonth", "taskType",
  ]);
  assert.equal(line.provider, flagshipLine.provider);
  // The sanitized line prices identically to the original.
  close(auditLine(line).currentCost, auditLine(flagshipLine).currentCost);
});

test("sanitize rejects non-objects, string numbers and unknown models", () => {
  assert.throws(() => sanitizeWorkloadLine("nope", 0));
  assert.throws(() =>
    sanitizeWorkloadLine({ ...flagshipLine, requestsPerMonth: "100000" }, 0),
  );
  assert.throws(() =>
    sanitizeWorkloadLine({ ...flagshipLine, model: "no-such-model" }, 0),
  );
});
