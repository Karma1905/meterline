"use client";

import { useState } from "react";
import type { CostReport } from "@/lib/cost-engine/engine";
import type { WorkloadLine } from "@/lib/validation/workload";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}

export default function ResultsPanel({ report, workloadLines }: { report: CostReport; workloadLines: WorkloadLine[] }) {
  const leverData = [
    { label: "Downgrade", value: report.downgradeSavings, className: "lever-downgrade" },
    { label: "Routing", value: report.routingSavings, className: "lever-routing" },
    { label: "Caching", value: report.cachingSavings, className: "lever-caching" },
    { label: "Batch", value: report.batchSavings, className: "lever-batch" },
  ];
  const maxLever = Math.max(...leverData.map((lever) => lever.value), 1);
  const isLowSavings = report.monthlySavings < 50;
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [publicUrl, setPublicUrl] = useState("");
  const [signupLoading, setSignupLoading] = useState<"price_alert" | "capacity_call" | null>(null);
  const [signupMessage, setSignupMessage] = useState("");

  async function saveReport() {
    setSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "save_report",
          workloadLines,
          lead: {
            email,
            companyName,
            role,
            monthlyLlmSpendBand: monthlySpendBand,
          },
        }),
      });
      const result = await response.json() as { publicUrl?: string; emailSent?: boolean; error?: string };

      if (!response.ok || !result.publicUrl) {
        setSaveMessage(result.error ?? "The report could not be saved.");
        return;
      }

      setPublicUrl(result.publicUrl);
      setSaveMessage(result.emailSent
        ? "Report saved and emailed."
        : "Report saved. Email delivery is not configured yet.");
    } catch {
      setSaveMessage("The report could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function requestSignup(type: "price_alert" | "capacity_call") {
    setSignupMessage("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSignupMessage("Enter a valid work email above first.");
      return;
    }
    setSignupLoading(type);
    try {
      const response = await fetch("/api/signups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type, email }),
      });
      const result = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        setSignupMessage(result.error ?? "Your request could not be saved.");
        return;
      }
      setSignupMessage(type === "price_alert"
        ? "You’re signed up for Costwise price-drop updates."
        : "Your Meterline capacity-call request is saved. The team can follow up by email.");
    } catch {
      setSignupMessage("Your request could not be saved. Check your connection and try again.");
    } finally {
      setSignupLoading(null);
    }
  }

  return (
    <section className="results-section" id="results" aria-labelledby="results-title">
      <div className="results-heading">
        <div>
          <p className="eyebrow">YOUR COST PLAN</p>
          <h2 id="results-title">Where your LLM spend can move</h2>
        </div>
        <button className="edit-button" type="button" onClick={() => document.getElementById("analyzer")?.scrollIntoView({ behavior: "smooth" })}>
          Edit workload
        </button>
      </div>

      <div className="headline-grid" aria-label="Cost summary">
        <article>
          <p>Current monthly spend</p>
          <strong>{formatCurrency(report.currentMonthlyCost)}</strong>
        </article>
        <article>
          <p>Optimised monthly spend</p>
          <strong>{formatCurrency(report.optimisedMonthlyCost)}</strong>
        </article>
        <article className="savings-headline">
          <p>Estimated annual savings</p>
          <strong>{formatCurrency(report.annualSavings)}</strong>
          <span>{formatCurrency(report.monthlySavings)} / month</span>
        </article>
      </div>

      <section className="save-report-panel" aria-labelledby="save-report-title">
        <div>
          <p className="eyebrow">SAVE THIS REPORT</p>
          <h3 id="save-report-title">Email me the result</h3>
        </div>
        <div className="lead-form">
          <label>
            Work email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              maxLength={254}
              required
            />
          </label>
          <label>
            Company <span>(optional)</span>
            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              maxLength={160}
              placeholder="Company name"
            />
          </label>
          <label>
            Role <span>(optional)</span>
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              maxLength={160}
              placeholder="Engineering lead"
            />
          </label>
          <label>
            Monthly LLM spend <span>(optional)</span>
            <select
              value={monthlySpendBand}
              onChange={(event) => setMonthlySpendBand(event.target.value)}
            >
              <option value="">Select a range</option>
              <option value="under-100">Under $100</option>
              <option value="100-500">$100-$500</option>
              <option value="500-1000">$500-$1,000</option>
              <option value="1000-5000">$1,000-$5,000</option>
              <option value="5000-plus">$5,000+</option>
            </select>
          </label>
        </div>
        <div className="save-report-actions">
          <button className="primary-button compact" type="button" onClick={saveReport} disabled={saving}>
            {saving ? "Saving..." : "Save and email report"}
          </button>
          {publicUrl ? (
            <a className="share-link" href={publicUrl} target="_blank" rel="noreferrer">
              Open public report
            </a>
          ) : null}
        </div>
        <p className="save-status" role="status">{saveMessage}</p>
      </section>

      {isLowSavings ? (
        <aside className="low-savings-callout">
          <strong>No inflated savings here.</strong>
          <p>
            This setup has less than $50 in estimated monthly savings. Sign up to be told when provider prices move for your stack.
          </p>
          <button type="button" className="secondary-button" onClick={() => requestSignup("price_alert")} disabled={signupLoading !== null}>
            {signupLoading === "price_alert" ? "Saving..." : "Tell me when prices drop"}
          </button>
        </aside>
      ) : report.monthlySavings > 1000 ? (
        <aside className="high-savings-callout">
          <div>
            <p className="eyebrow">COSTWISE CAPACITY</p>
            <strong>Capture more of this $1,000+ monthly saving.</strong>
          </div>
          <button type="button" className="primary-button compact" onClick={() => requestSignup("capacity_call")} disabled={signupLoading !== null}>
            {signupLoading === "capacity_call" ? "Saving..." : "Request a Meterline capacity call"}
          </button>
        </aside>
      ) : null}
      {signupMessage ? <p className="save-status" role="status">{signupMessage}</p> : null}

      <div className="results-grid">
        <div className="line-results">
          <div className="results-subheading">
            <p className="eyebrow">WORKLOAD BREAKDOWN</p>
            <h3>Per-line plan</h3>
          </div>
          {report.lines.map((line) => (
            <article className="line-result" key={line.lineIndex}>
              <div className="line-result-top">
                <div>
                  <p>Line {line.lineIndex + 1}</p>
                  <h4>{line.currentModel}</h4>
                </div>
                <strong>{formatCurrency(line.monthlySavings)} saved</strong>
              </div>
              <div className="model-change">
                <span>{formatCurrency(line.currentCost)} / month</span>
                <span className="change-arrow" aria-hidden="true">→</span>
                <span>{line.recommendedModel}</span>
              </div>
              <p className="line-reason">{line.reason}</p>

              <div className="option-table" aria-label={`Top model options for line ${line.lineIndex + 1}`}>
                {line.topOptions.map((option) => (
                  <div className="option-row" key={option.model.id}>
                    <div>
                      <strong>{option.model.name}</strong>
                      <span>{option.qualityTier}</span>
                    </div>
                    <div>
                      <strong>{formatCurrency(option.monthlyCost)}</strong>
                      <span>{option.tradeOff}</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <aside className="lever-panel">
          <div className="results-subheading">
            <p className="eyebrow">SAVINGS SOURCES</p>
            <h3>What moved the price</h3>
          </div>
          <div className="lever-chart" aria-label="Savings contribution chart">
            {leverData.map((lever) => (
              <div className="lever-row" key={lever.label}>
                <div>
                  <span>{lever.label}</span>
                  <strong>{formatCurrency(lever.value)}</strong>
                </div>
                <div className="lever-track">
                  <span
                    className={lever.className}
                    style={{ width: `${lever.value === 0 ? 0 : Math.max(6, (lever.value / maxLever) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="capacity-row">
            <div>
              <span>Committed capacity</span>
              <strong>{formatCurrency(report.capacitySavings)}</strong>
            </div>
            <p>
              A flat 20% Costwise discount estimate applied after cache, batch, routing, and downgrade logic.
            </p>
          </div>

          <div className="method-note">
            <strong>Lever order and marginal cost</strong>
            <p>Baseline: {formatCurrency(report.lines.reduce((sum, line) => sum + line.stages.baseline, 0))}</p>
            <p>1. Downgrade: −{formatCurrency(report.downgradeSavings)}</p>
            <p>2. Routing: −{formatCurrency(report.routingSavings)}</p>
            <p>3. Prompt cache: −{formatCurrency(report.cachingSavings)}</p>
            <p>4. Batch pricing: −{formatCurrency(report.batchSavings)}</p>
            <p>5. Committed capacity: −{formatCurrency(report.capacitySavings)}</p>
            <p>Final: {formatCurrency(report.optimisedMonthlyCost)}</p>
          </div>

          <p className="assumption-note">
            {report.assumptions.routingSplit}
          </p>
          <p className="assumption-note">
            Model rates are source snapshots. Google cache storage and grounding tool charges are excluded; Mistral input and output prices use the official separate rate columns.
          </p>
        </aside>
      </div>
    </section>
  );
}
