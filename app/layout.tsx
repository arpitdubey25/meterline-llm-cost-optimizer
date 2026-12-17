import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meterline — LLM Cost Optimizer",
  description:
    "Free LLM cost audit: see what your workload really costs and where downgrades, caching, batch and routing save money.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
