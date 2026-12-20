import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auditWorkload, type WorkloadLine } from "../../../lib/engine";
import { storeGet, type PublicReport } from "../../../lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

async function load(id: string): Promise<PublicReport | null> {
  if (!/^[a-z0-9-]{4,40}$/i.test(id)) return null;
  return storeGet<PublicReport>(`report:${id}`);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const report = await load((await params).id);
  if (!report) return { title: "Meterline audit" };
  const s = report.summary;
  const title = `LLM audit: ${money(s.currentMonthly)}/mo → ${money(s.optimizedMonthly)}/mo`;
  const description = `Potential saving ${money(s.monthlySavings)}/month (${money(s.annualSavings)}/year) from downgrades, routing, caching, batch and Meterline capacity.`;
  return {
    title, description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const report = await load((await params).id);
  if (!report) notFound();
  const audit = auditWorkload(report!.lines as WorkloadLine[]);
  return (
    <main>
      <h1>Meterline LLM cost audit</h1>
      <p>Shared audit created {new Date(report!.createdAt).toLocaleDateString("en-US")}. Personal details are never shown on public reports.</p>
      <section className="results" aria-label="Audit summary">
        <div className="headline">
          <div><span>Current spend</span><strong>{money(audit.currentMonthly)}/mo</strong></div>
          <div><span>Optimized spend</span><strong>{money(audit.optimizedMonthly)}/mo</strong></div>
          <div className="save-card"><span>You save</span><strong>{money(audit.monthlySavings)}/mo · {money(audit.annualSavings)}/yr</strong>{audit.currentMonthly > 0 && <span className="save-pct">{((audit.monthlySavings / audit.currentMonthly) * 100).toFixed(1)}% lower than today</span>}</div>
        </div>
        {audit.lines.map((r) => (
          <article key={r.line.id} className="line-result">
            <p><strong>{r.currentModel.provider} {r.currentModel.model}</strong> {money(r.currentCost)}/mo → <strong>{r.recommendedModel.provider} {r.recommendedModel.model}</strong> {money(r.finalCost)}/mo</p>
            <p>{r.reason}</p>
          </article>
        ))}
        <p><a href="/">Run your own free audit</a></p>
      </section>
    </main>
  );
}
