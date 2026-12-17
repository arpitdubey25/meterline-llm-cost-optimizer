import { NextResponse } from "next/server";
import { INTAKE_MAX_CHARS, INTAKE_SYSTEM_PROMPT, allowedModelsText, parseIntakeJson } from "../../../lib/intake";
import { clientIp, rateLimit, reserveSpend } from "../../../lib/guard";

export const runtime = "nodejs";
const FALLBACK = "Plain-English intake is unavailable right now — the manual form below works fully. Please fill it in directly.";

/**
 * POST {text} -> {lines} schema-validated, for user review/editing.
 * Any failure (no key, timeout, invalid JSON, caps) returns fallback:true
 * and the UI keeps the manual form. The LLM never does cost math.
 * Env: METERLINE_LLM_API_KEY, METERLINE_LLM_BASE_URL (OpenAI-compatible,
 * default https://api.openai.com/v1), METERLINE_LLM_MODEL,
 * INTAKE_DAILY_USD_CAP (default 5).
 */
export async function POST(req: Request) {
  if (!rateLimit(`intake:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ fallback: true, error: "Too many intake requests this hour. " + FALLBACK }, { status: 429 });
  }
  let text = "";
  try { text = String((await req.json())?.text ?? ""); } catch { /* handled below */ }
  if (!text.trim() || text.length > INTAKE_MAX_CHARS) {
    return NextResponse.json({ fallback: true, error: `Describe your workload in up to ${INTAKE_MAX_CHARS} characters, or use the manual form.` }, { status: 400 });
  }
  const key = process.env.METERLINE_LLM_API_KEY;
  if (!key) return NextResponse.json({ fallback: true, error: FALLBACK }, { status: 503 });
  const cap = Number(process.env.INTAKE_DAILY_USD_CAP ?? 5);
  // Conservative per-call estimate reserves against the hard daily cap.
  if (!reserveSpend(0.02, cap)) {
    return NextResponse.json({ fallback: true, error: "Daily intake budget reached. " + FALLBACK }, { status: 429 });
  }
  try {
    const base = (process.env.METERLINE_LLM_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.METERLINE_LLM_MODEL ?? "gpt-6-luna",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: `Allowed models: ${allowedModelsText()}\n\nWorkload: ${text}` },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`LLM ${res.status}`);
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("Empty LLM response");
    const lines = parseIntakeJson(content);
    return NextResponse.json({ lines, review: "Extracted by AI — please review and edit every field before trusting the audit." });
  } catch {
    return NextResponse.json({ fallback: true, error: FALLBACK }, { status: 502 });
  }
}
