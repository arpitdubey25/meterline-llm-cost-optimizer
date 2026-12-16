import { test } from "node:test";
import assert from "node:assert/strict";
import { MODEL_PRICES, PROVIDERS, findModel } from "../lib/pricing.ts";

test("covers at least six providers", () => {
  assert.ok(PROVIDERS.length >= 6, `only ${PROVIDERS.length} providers`);
});

test("every model has positive input/output rates", () => {
  for (const m of MODEL_PRICES) {
    assert.ok(m.inputPerMTok > 0, `${m.provider}/${m.model} input`);
    assert.ok(m.outputPerMTok > 0, `${m.provider}/${m.model} output`);
    if (m.cachedInputPerMTok !== null) {
      assert.ok(
        m.cachedInputPerMTok < m.inputPerMTok,
        `${m.provider}/${m.model} cached rate must be below input rate`,
      );
    }
    if (m.batchDiscount !== null) {
      assert.ok(m.batchDiscount > 0 && m.batchDiscount < 1);
    }
  }
});

test("spot-checks against PRICING_SOURCES.md (16 Dec 2026 snapshot)", () => {
  assert.equal(findModel("OpenAI", "gpt-6.2-sol")?.inputPerMTok, 2);
  assert.equal(findModel("Anthropic", "claude-sonnet-5-5")?.outputPerMTok, 10);
  assert.equal(findModel("Google", "gemini-4-carbon")?.inputPerMTok, 4);
  assert.equal(findModel("DeepSeek", "deepseek-flash")?.cachedInputPerMTok, 0.006);
  assert.equal(findModel("Groq", "openai/gpt-oss-120b")?.outputPerMTok, 0.71);
});
