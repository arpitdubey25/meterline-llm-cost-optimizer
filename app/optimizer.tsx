"use client";

import { useEffect, useMemo, useState } from "react";
import { MODEL_PRICES, PROVIDERS } from "../lib/pricing";
import {
  auditWorkload,
  type QualityTier,
  type TaskType,
  type WorkloadLine,
} from "../lib/engine";

const STORAGE_KEY = "meterline-workload-v1";

const TASK_TYPES: TaskType[] = [
  "chat",
  "coding",
  "summarization",
  "classification",
  "extraction",
  "reasoning",
  "other",
];

let nextId = 2;
const defaultLines: WorkloadLine[] = [
  {
    id: "l1",
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    requestsPerMonth: 100000,
    avgInputTokens: 2000,
    avgOutputTokens: 500,
    taskType: "chat",
    quality: "flagship",
    repeatedPrefixShare: 0.5,
    batchableShare: 0.4,
  },
];

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });

const LEVER_LABELS: [keyof ReturnType<typeof auditWorkload>["leverTotals"], string][] = [
  ["downgrade", "Model downgrade"],
  ["routing", "Routing easy requests"],
  ["caching", "Prompt caching"],
  ["batch", "Batch pricing"],
  ["meterline", "Meterline capacity (−20%)"],
];

export default function Optimizer() {
  const [lines, setLines] = useState<WorkloadLine[]>(defaultLines);
  const [loaded, setLoaded] = useState(false);

  // Form state persists across reloads.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkloadLine[];
        if (Array.isArray(parsed) && parsed.length > 0) setLines(parsed);
      }
    } catch {
      // Corrupt saved state: fall back to the example line.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const result = useMemo(() => {
    try {
      return { audit: auditWorkload(lines), error: null as string | null };
    } catch (e) {
      return { audit: null, error: e instanceof Error ? e.message : "Invalid input" };
    }
  }, [lines]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const addLine = () =>
    setLines((prev) => [
      ...prev,
      {
        id: `l${nextId++}`,
        provider: "Anthropic",
        model: "claude-sonnet-5-5",
        requestsPerMonth: 50000,
        avgInputTokens: 1500,
        avgOutputTokens: 400,
        taskType: "summarization",
        quality: "mid",
        repeatedPrefixShare: 0.3,
        batchableShare: 0.5,
      },
    ]);

  const removeLine = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const audit = result.audit;
  const maxLever = audit
    ? Math.max(1, ...LEVER_LABELS.map(([key]) => audit.leverTotals[key]))
    : 1;

  return (
    <div>
      <section aria-label="Your workload">
        {lines.map((line, i) => (
          <fieldset key={line.id} className="line-card">
            <legend>Workload line {i + 1}</legend>
            <div className="grid">
              <label>
                Provider
                <select
                  value={line.provider}
                  onChange={(e) => {
                    const provider = e.target.value;
                    const model = MODEL_PRICES.find((m) => m.provider === provider)!.model;
                    update(line.id, { provider, model });
                  }}
                >
                  {PROVIDERS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Current model
                <select
                  value={line.model}
                  onChange={(e) => update(line.id, { model: e.target.value })}
                >
                  {MODEL_PRICES.filter((m) => m.provider === line.provider).map((m) => (
                    <option key={m.model} value={m.model}>
                      {m.model} ({m.tier})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Requests / month
                <input
                  type="number"
                  min={0}
                  value={line.requestsPerMonth}
                  onChange={(e) => update(line.id, { requestsPerMonth: Number(e.target.value) })}
                />
              </label>
              <label>
                Avg input tokens
                <input
                  type="number"
                  min={0}
                  value={line.avgInputTokens}
                  onChange={(e) => update(line.id, { avgInputTokens: Number(e.target.value) })}
                />
              </label>
              <label>
                Avg output tokens
                <input
                  type="number"
                  min={0}
                  value={line.avgOutputTokens}
                  onChange={(e) => update(line.id, { avgOutputTokens: Number(e.target.value) })}
                />
              </label>
              <label>
                Task type
                <select
                  value={line.taskType}
                  onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Quality needed
                <select
                  value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityTier })}
                >
                  <option value="flagship">Flagship</option>
                  <option value="mid">Mid</option>
                  <option value="small">Small</option>
                </select>
              </label>
              <label>
                Repeated prefix share (%)
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(line.repeatedPrefixShare * 100)}
                  onChange={(e) =>
                    update(line.id, { repeatedPrefixShare: Number(e.target.value) / 100 })
                  }
                />
              </label>
              <label>
                Can wait 24h / batch (%)
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(line.batchableShare * 100)}
                  onChange={(e) =>
                    update(line.id, { batchableShare: Number(e.target.value) / 100 })
                  }
                />
              </label>
            </div>
            {lines.length > 1 && (
              <button type="button" onClick={() => removeLine(line.id)}>
                Remove line
              </button>
            )}
          </fieldset>
        ))}
        <button type="button" onClick={addLine}>
          + Add workload line
        </button>
      </section>

      <section aria-label="Results" className="results">
        <h2>Your audit</h2>
        {result.error && <p role="alert">Check your inputs: {result.error}</p>}
        {audit && (
          <>
            <div className="headline">
              <div>
                <span>Current spend</span>
                <strong>{money(audit.currentMonthly)}/mo</strong>
              </div>
              <div>
                <span>Optimized spend</span>
                <strong>{money(audit.optimizedMonthly)}/mo</strong>
              </div>
              <div>
                <span>You save</span>
                <strong>
                  {money(audit.monthlySavings)}/mo · {money(audit.annualSavings)}/yr
                </strong>
              </div>
            </div>

            {audit.verdict === "high" && (
              <p className="cta">
                You are leaving over $1,000/month on the table. Meterline can lock in
                discounted committed-use capacity for this workload — book a call to
                claim the rate before it changes.
              </p>
            )}
            {audit.verdict === "low" && (
              <p className="cta">
                Honestly: your setup is already efficient — under $50/month of savings
                here. We will not invent savings that are not there. Sign up for
                price-drop alerts and we will tell you when a cheaper model lands.
              </p>
            )}

            <h3>Where the savings come from</h3>
            <p className="note">
              Levers apply in order — downgrade, routing, caching, batch, then the
              Meterline discount last — so no dollar is counted twice.
            </p>
            <div className="bars">
              {LEVER_LABELS.map(([key, label]) => (
                <div key={key} className="bar-row">
                  <span>{label}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(audit.leverTotals[key] / maxLever) * 100}%` }}
                    />
                  </div>
                  <span>{money(audit.leverTotals[key])}/mo</span>
                </div>
              ))}
            </div>

            <h3>Line by line</h3>
            {audit.lines.map((r) => (
              <article key={r.line.id} className="line-result">
                <p>
                  <strong>
                    {r.currentModel.provider} {r.currentModel.model}
                  </strong>{" "}
                  {money(r.currentCost)}/mo →{" "}
                  <strong>
                    {r.recommendedModel.provider} {r.recommendedModel.model}
                  </strong>{" "}
                  {money(r.finalCost)}/mo (save {money(r.totalSavings)}/mo)
                </p>
                <p>{r.reason}</p>
                <p className="note">
                  Top options at {r.line.quality} quality:{" "}
                  {r.topOptions
                    .map((o) => `${o.provider} ${o.model} ${money(o.monthlyCost)}/mo`)
                    .join(" · ")}
                </p>
              </article>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
