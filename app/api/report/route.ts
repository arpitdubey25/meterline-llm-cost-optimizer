import { NextResponse } from "next/server";
import { auditWorkload, type WorkloadLine } from "../../../lib/engine";
import { newReportId, storeSet, type PublicReport } from "../../../lib/store";
import { clientIp, rateLimit } from "../../../lib/guard";
export const runtime = "nodejs";
/** POST {lines} -> {id, url}. Public report strips all personal data. */
export async function POST(req: Request) {
  if (!rateLimit(`report:${clientIp(req)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many reports this hour." }, { status: 429 });
  }
  try {
    const lines = (await req.json())?.lines as WorkloadLine[];
    if (!Array.isArray(lines) || lines.length === 0 || lines.length > 10) throw new Error("Invalid lines");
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
