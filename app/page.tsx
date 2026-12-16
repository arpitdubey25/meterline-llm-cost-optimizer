import { PROVIDERS, PRICING_SNAPSHOT_DATE } from "../lib/pricing";

export default function HomePage() {
  return (
    <main>
      <h1>Meterline — LLM Cost Optimizer</h1>
      <p>
        Free, no-login audit of your LLM spend across {PROVIDERS.length}{" "}
        providers ({PROVIDERS.join(", ")}). Pricing verified{" "}
        {PRICING_SNAPSHOT_DATE}.
      </p>
      <p>Workload form and results are under construction.</p>
    </main>
  );
}
