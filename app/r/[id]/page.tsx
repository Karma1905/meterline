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
    title: `Save $${Math.round(savings).toLocaleString("en-US")}/month | Costwise`,
    description: "A public, shareable LLM cost optimization report.",
    openGraph: {
      title: `Potential LLM savings: $${Math.round(savings).toLocaleString("en-US")}/month`,
      description: "Current spend, optimized spend, and cost-saving levers.",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Potential LLM savings: $${Math.round(savings).toLocaleString("en-US")}/month`,
      description: "A public Costwise LLM cost report.",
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
          <p className="eyebrow">COSTWISE REPORT</p>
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

        <section className="public-workloads" aria-labelledby="public-workloads-title">
          <h2 id="public-workloads-title">Workload and model details</h2>
          {report.lines.map((rawLine, index) => {
            const line = rawLine as {
              currentModel: string;
              recommendedModel: string;
              monthlySavings: number;
              currentCost: number;
            };
            const workload = report.workloadLines?.[index];
            return (
              <article className="public-workload-line" key={index}>
                <h3>Line {index + 1}: {line.currentModel} → {line.recommendedModel}</h3>
                {workload ? (
                  <p>{workload.provider} · {workload.requestsPerMonth.toLocaleString("en-US")} requests/month · {workload.averageInputTokens.toLocaleString("en-US")} input / {workload.averageOutputTokens.toLocaleString("en-US")} output tokens per request</p>
                ) : <p>Workload details are unavailable for this older report.</p>}
                <p>Current line cost: {format(line.currentCost)} / month · estimated savings: {format(line.monthlySavings)} / month</p>
              </article>
            );
          })}
        </section>

        <p className="public-report-note">
          This link contains non-personal workload, model, and savings data only.
        </p>
      </section>
    </main>
  );
}
