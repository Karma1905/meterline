import type { Metadata } from "next";

export const instant = false;
import { getStoredReport } from "@/lib/storage/reports";

interface PublicReportPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PublicReportPageProps): Promise<Metadata> {
  const { id } = await params;
  const stored = await getStoredReport(id);
  const savings = stored?.public_report.monthlySavings ?? 0;

  return {
    title: `Save $${Math.round(savings).toLocaleString("en-US")}/month | Meterline`,
    description: "A public, shareable LLM cost optimization report.",
    openGraph: {
      title: `Potential LLM savings: $${Math.round(savings).toLocaleString("en-US")}/month`,
      description: "Current spend, optimized spend, and cost-saving levers.",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Potential LLM savings: $${Math.round(savings).toLocaleString("en-US")}/month`,
      description: "A public Meterline LLM cost report.",
    },
  };
}

export default async function PublicReportPage({ params }: PublicReportPageProps) {
  const { id } = await params;
  const stored = await getStoredReport(id);

  if (!stored) {
    return (
      <main className="public-report-page">
        <section className="public-report-shell">
          <p className="eyebrow">METERLINE REPORT</p>
          <h1>Report not found</h1>
          <p>This public link is invalid or the report no longer exists.</p>
        </section>
      </main>
    );
  }

  const report = stored.public_report;
  const format = (value: number) => new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);

  return (
    <main className="public-report-page">
      <section className="public-report-shell">
        <p className="eyebrow">PUBLIC LLM COST REPORT</p>
        <h1>Potential monthly savings: {format(report.monthlySavings)}</h1>

        <div className="public-report-grid">
          <article>
            <p>Current monthly spend</p>
            <strong>{format(report.currentMonthlyCost)}</strong>
          </article>
          <article>
            <p>Optimised monthly spend</p>
            <strong>{format(report.optimisedMonthlyCost)}</strong>
          </article>
          <article>
            <p>Annual savings</p>
            <strong>{format(report.annualSavings)}</strong>
          </article>
        </div>

        <div className="public-lever-list">
          <p><span>Downgrade</span><strong>{format(report.downgradeSavings)}</strong></p>
          <p><span>Caching</span><strong>{format(report.cachingSavings)}</strong></p>
          <p><span>Batch</span><strong>{format(report.batchSavings)}</strong></p>
          <p><span>Routing</span><strong>{format(report.routingSavings)}</strong></p>
          <p><span>Committed capacity</span><strong>{format(report.capacitySavings)}</strong></p>
        </div>

        <p className="public-report-note">
          This link contains non-personal workload, model, and savings data only.
        </p>
      </section>
    </main>
  );
}
