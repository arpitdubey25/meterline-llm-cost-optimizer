/** In-memory abuse guards. Per-instance on serverless; documented limits. */
const hits = new Map<string, number[]>();
let spendDay = ""; let spendUsd = 0;
export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return false; }
  arr.push(now); hits.set(key, arr); return true;
}
export function reserveSpend(usd: number, capUsd: number, now = new Date()): boolean {
  const day = now.toISOString().slice(0, 10);
  if (day !== spendDay) { spendDay = day; spendUsd = 0; }
  if (spendUsd + usd > capUsd) return false;
  spendUsd += usd; return true;
}
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
