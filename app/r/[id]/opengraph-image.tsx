import { ImageResponse } from "next/og";
import { storeGet, type PublicReport } from "../../../lib/store";
export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Meterline LLM cost audit savings";
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const report = await storeGet<PublicReport>(`report:${(await params).id}`);
  const s = report?.summary;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 64, background: "#14213d", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 36, opacity: 0.85 }}>Meterline — LLM Cost Optimizer</div>
        {s ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24 }}>{`Save ${money(s.monthlySavings)}/month`}</div>
            <div style={{ fontSize: 40, marginTop: 16 }}>{`${money(s.currentMonthly)}/mo to ${money(s.optimizedMonthly)}/mo - ${money(s.annualSavings)}/year`}</div>
          </div>
        ) : (
          <div style={{ fontSize: 64, fontWeight: 800, marginTop: 24 }}>Free LLM cost audit</div>
        )}
      </div>
    ),
    size,
  );
}
