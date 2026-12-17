import { promises as fs } from "node:fs";
import path from "node:path";
/**
 * Storage: Upstash Redis REST when env is set (production), else a local
 * JSON file under .data/ (dev/demo, gitignored). Public reports never
 * contain email/company; leads are stored separately.
 */
export interface PublicReport { id: string; createdAt: string; lines: unknown; summary: { currentMonthly: number; optimizedMonthly: number; monthlySavings: number; annualSavings: number; verdict: string }; }
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(cmd: unknown[]): Promise<unknown> {
  const res = await fetch(redisUrl!, { method: "POST", headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  if (!res.ok) throw new Error(`Store error ${res.status}`);
  return (await res.json()).result;
}
const file = path.join(process.cwd(), ".data", "store.json");
async function readFileStore(): Promise<Record<string, unknown>> {
  try { return JSON.parse(await fs.readFile(file, "utf8")); } catch { return {}; }
}
export async function storeSet(key: string, value: unknown): Promise<void> {
  if (redisUrl && redisToken) { await redis(["SET", key, JSON.stringify(value)]); return; }
  const data = await readFileStore(); data[key] = value;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
export async function storeGet<T>(key: string): Promise<T | null> {
  if (redisUrl && redisToken) { const v = await redis(["GET", key]); return v ? JSON.parse(v as string) as T : null; }
  const data = await readFileStore(); return (data[key] as T) ?? null;
}
export function newReportId(): string {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}
