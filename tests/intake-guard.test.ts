import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIntakeJson } from "../lib/intake.ts";
import { rateLimit, reserveSpend } from "../lib/guard.ts";

test("intake JSON is schema-validated into workload lines", () => {
  const lines = parseIntakeJson(JSON.stringify({ lines: [{ provider: "OpenAI", model: "gpt-6.2-sol", requestsPerMonth: 50000, avgInputTokens: 1000, avgOutputTokens: 300, taskType: "chat", quality: "mid", repeatedPrefixShare: 0.4, batchableShare: 0.2 }] }));
  assert.equal(lines.length, 1);
  assert.equal(lines[0].model, "gpt-6.2-sol");
});
test("intake rejects unknown models and empty extraction (manual fallback)", () => {
  assert.throws(() => parseIntakeJson(JSON.stringify({ lines: [{ provider: "OpenAI", model: "invented", requestsPerMonth: 1, avgInputTokens: 1, avgOutputTokens: 1 }] })));
  assert.throws(() => parseIntakeJson('{"lines":[]}'));
  assert.throws(() => parseIntakeJson("not json"));
});
test("rate limit blocks after max hits in window", () => {
  const key = `test-${Date.now()}`;
  assert.equal(rateLimit(key, 2, 60000), true);
  assert.equal(rateLimit(key, 2, 60000), true);
  assert.equal(rateLimit(key, 2, 60000), false);
});
test("daily spend cap refuses reservations beyond cap", () => {
  const day = new Date("2030-01-01T00:00:00Z");
  assert.equal(reserveSpend(4.99, 5, day), true);
  assert.equal(reserveSpend(0.02, 5, day), false);
});
