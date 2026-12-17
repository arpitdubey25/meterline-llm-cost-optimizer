import { NextResponse } from "next/server";
import { storeSet } from "../../../lib/store";
import { clientIp, rateLimit } from "../../../lib/guard";
export const runtime = "nodejs";
/**
 * POST {email, company?, role?, spendBand?, reportId?, reportUrl?}
 * Stores the lead (Upstash in prod, .data file locally, or LEAD_WEBHOOK_URL),
 * and sends the report link by email when RESEND_API_KEY is configured.
 * Without a mail key the lead is still stored and emailQueued=false is
 * returned honestly — the share link is shown on screen either way.
 */
export async function POST(req: Request) {
  if (!rateLimit(`lead:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many submissions this hour." }, { status: 429 });
  }
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* below */ }
  const email = String(body.email ?? "").trim().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const lead = {
    email,
    company: String(body.company ?? "").slice(0, 120),
    role: String(body.role ?? "").slice(0, 120),
    spendBand: String(body.spendBand ?? "").slice(0, 40),
    reportId: String(body.reportId ?? "").slice(0, 40),
    createdAt: new Date().toISOString(),
  };
  try {
    await storeSet(`lead:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, lead);
    if (process.env.LEAD_WEBHOOK_URL) {
      await fetch(process.env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(10000) });
    }
  } catch {
    return NextResponse.json({ error: "Could not save right now. Your share link still works." }, { status: 502 });
  }
  let emailSent = false;
  const reportUrl = String(body.reportUrl ?? "").slice(0, 500);
  if (process.env.RESEND_API_KEY && reportUrl) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.LEAD_FROM_EMAIL ?? "Meterline <reports@meterline.example>",
          to: [email],
          subject: "Your Meterline LLM cost audit",
          text: `Your audit is saved here: ${reportUrl}\n\nIt shows current vs optimized LLM spend with every rate traced to a dated provider source.`,
        }),
        signal: AbortSignal.timeout(10000),
      });
      emailSent = res.ok;
    } catch { emailSent = false; }
  }
  return NextResponse.json({ saved: true, emailSent });
}
