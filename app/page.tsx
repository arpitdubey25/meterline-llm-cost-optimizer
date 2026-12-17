import { PROVIDERS, PRICING_SNAPSHOT_DATE } from "../lib/pricing";
import Optimizer from "./optimizer";

export default function HomePage() {
  return (
    <main>
      <h1>Meterline — LLM Cost Optimizer</h1>
      <p>
        Free, no-login audit of your LLM spend across {PROVIDERS.length} providers
        ({PROVIDERS.join(", ")}). Describe your workload and see current vs
        optimized spend instantly. Pricing verified {PRICING_SNAPSHOT_DATE} against
        official provider pages.
      </p>
      <Optimizer />
      <footer>
        <p>
          Estimates use published per-token list prices. Your actual bill depends on
          your contract, region, and real token mix — the audit shows where to look,
          not a guaranteed invoice.
        </p>
      </footer>
    </main>
  );
}
