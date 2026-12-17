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
  const [intakeText, setIntakeText] = useState("");
  const [intakeMsg, setIntakeMsg] = useState<string | null>(null);
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [leadMsg, setLeadMsg] = useState<string | null>(null);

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

  const runIntake = async () => {
    setIntakeBusy(true); setIntakeMsg(null);
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: intakeText }) });
      const data = await res.json();
      if (data.lines?.length) {
        setLines(data.lines);
        setIntakeMsg(data.review ?? "Extracted — review and edit every field below before trusting the audit.");
      } else {
        setIntakeMsg(data.error ?? "Intake unavailable — the manual form below works fully.");
      }
    } catch {
      setIntakeMsg("Intake unavailable — the manual form below works fully.");
    } finally { setIntakeBusy(false); }
  };

  const saveReport = async () => {
    setLeadMsg(null);
    try {
      const r = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
      const rd = await r.json();
      if (!rd.url) throw new Error(rd.error ?? "Could not create share link");
      const full = `${window.location.origin}${rd.url}`;
      setShareUrl(full);
      if (email.trim()) {
        const l = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, company, role, spendBand, reportId: rd.id, reportUrl: full }) });
        const ld = await l.json();
        setLeadMsg(l.ok ? (ld.emailSent ? "Saved — report link emailed to you." : "Saved. Email sending is not configured yet, so copy your share link below.") : (ld.error ?? "Could not save email."));
      } else {
        setLeadMsg("Share link created. Add your email to save it to your inbox.");
      }
    } catch (e) { setLeadMsg(e instanceof Error ? e.message : "Could not save report."); }
  };

  return (
    <div>
      <section id="audit" aria-label="Describe your workload" className="line-card">
        <h2>Describe it in plain English</h2>
        <p className="note">Example: “We run 200k support chats a month on a flagship model, about 2,000 input and 500 output tokens each. Half the prompt repeats and 40% can wait a day.” AI only fills the form — you review every field, and the math is deterministic.</p>
        <label>
          Your workload
          <textarea value={intakeText} maxLength={2000} rows={4} onChange={(e) => setIntakeText(e.target.value)} placeholder="Describe your LLM workload…" />
        </label>
        <p className="card-actions"><button type="button" onClick={runIntake} disabled={intakeBusy || !intakeText.trim()}>
          {intakeBusy ? "Reading…" : "Fill the form for me"}
        </button></p>
        {intakeMsg && <p role="status">{intakeMsg}</p>}
      </section>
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
              <p className="card-actions"><button type="button" className="btn-ghost" onClick={() => removeLine(line.id)}>
                Remove line
              </button></p>
            )}
          </fieldset>
        ))}
        <button type="button" className="btn-secondary" onClick={addLine}>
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
              <div className="save-card">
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

            <h3>Save or share this audit</h3>
            <div className="grid">
              <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></label>
              <label>Company (optional)<input value={company} onChange={(e) => setCompany(e.target.value)} /></label>
              <label>Role (optional)<input value={role} onChange={(e) => setRole(e.target.value)} /></label>
              <label>Monthly LLM spend (optional)
                <select value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
                  <option value="">Prefer not to say</option>
                  <option>Under $500</option><option>$500–$2,000</option>
                  <option>$2,000–$10,000</option><option>Over $10,000</option>
                </select>
              </label>
            </div>
            <p><button type="button" onClick={saveReport}>Save report &amp; get share link</button></p>
            {leadMsg && <p role="status">{leadMsg}</p>}
            {shareUrl && <p>Shareable link (no personal details shown): <a href={shareUrl}>{shareUrl}</a></p>}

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
