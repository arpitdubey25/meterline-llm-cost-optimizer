import { PROVIDERS, PRICING_SNAPSHOT_DATE } from "../lib/pricing";
import Optimizer from "./optimizer";

export default function HomePage() {
  return (
    <main>
      <a className="skip-link" href="#audit">
        Skip to the free audit
      </a>
      <header className="hero">
        <p className="eyebrow">Meterline · Free LLM cost audit</p>
        <h1>See what your LLM workload really costs — and what it could cost.</h1>
        <p className="hero-sub">
          Describe your workload in plain English or fill the form. You instantly
          see current vs optimized spend across {PROVIDERS.length} providers, with
          the catch in every saving shown line by line. No login, no card.
        </p>
        <p className="hero-action">
          <a className="btn-primary" href="#audit">
            Run my free audit
          </a>
          <span className="hero-action-note">Takes about a minute · results stay on this page</span>
        </p>
        <ul className="proof-strip" aria-label="Why you can trust the numbers">
          <li>
            <strong>{PROVIDERS.length} providers</strong>
            <span>{PROVIDERS.join(", ")}</span>
          </li>
          <li>
            <strong>Pricing verified {PRICING_SNAPSHOT_DATE}</strong>
            <span>against official provider pages, sources in the repo</span>
          </li>
          <li>
            <strong>Deterministic math</strong>
            <span>AI only fills the form — you review it, code does the sums</span>
          </li>
          <li>
            <strong>Honest verdict</strong>
            <span>under $50/month of savings, we say so instead of inventing some</span>
          </li>
        </ul>
      </header>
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
