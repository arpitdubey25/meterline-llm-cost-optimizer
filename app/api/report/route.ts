import { NextResponse } from "next/server";
import { auditWorkload, sanitizeWorkloadLine } from "../../../lib/engine";
import { newReportId, storeSet, type PublicReport } from "../../../lib/store";
import { clientIp, rateLimit } from "../../../lib/guard";
export const runtime = "nodejs";
/** POST {lines} -> {id, url}. Public report strips all personal data. */
export async function POST(req: Request) {
  if (!rateLimit(`report:${clientIp(req)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many reports this hour." }, { status: 429 });
  }
  try {
    const rawLines = (await req.json())?.lines;
    if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 10) throw new Error("Invalid lines");
    // Keep only known workload fields: the stored report is public, so
    // nothing else from the request body may end up in it.
    const lines = rawLines.map((raw, i) => sanitizeWorkloadLine(raw, i));
    const audit = auditWorkload(lines); // validates models/numbers server-side
    const report: PublicReport = {
      id: newReportId(), createdAt: new Date().toISOString(), lines,
      summary: { currentMonthly: audit.currentMonthly, optimizedMonthly: audit.optimizedMonthly, monthlySavings: audit.monthlySavings, annualSavings: audit.annualSavings, verdict: audit.verdict },
    };
    await storeSet(`report:${report.id}`, report);
    return NextResponse.json({ id: report.id, url: `/r/${report.id}` });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Invalid report" }, { status: 400 });
  }
}
