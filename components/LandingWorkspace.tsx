"use client";

import { useEffect, useRef, useState } from "react";
import { getModelsByProvider } from "@/lib/models/catalogue";
import { calculateCostReport, type CostReport } from "@/lib/cost-engine/engine";
import ResultsPanel from "@/components/ResultsPanel";
import {
  workloadSchema,
  type InferredField,
  type Provider,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "@/lib/validation/workload";

const STORAGE_KEY = "costwise-workload-v1";

const initialLine: WorkloadLine = {
  provider: "OpenAI",
  model: "gpt-6.2-sol",
  requestsPerMonth: 40000,
  averageInputTokens: 1800,
  averageOutputTokens: 220,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0,
};

export default function LandingWorkspace() {
  const [mode, setMode] = useState<"describe" | "details">("describe");
  const [description, setDescription] = useState(
    "We run a support chatbot on GPT-6.2 Sol for about 40,000 chats a month.",
  );
  const [workloadLines, setWorkloadLines] = useState<WorkloadLine[]>([initialLine]);
  const [loadedFromStorage, setLoadedFromStorage] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeMessage, setIntakeMessage] = useState("");
  const [costReport, setCostReport] = useState<CostReport | null>(null);
  const analyzerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as {
            mode?: "describe" | "details";
            description?: string;
            workloadLines?: WorkloadLine[];
          };
          const result = workloadSchema.safeParse({ lines: parsed.workloadLines });
          if (parsed.mode) setMode(parsed.mode);
          if (typeof parsed.description === "string") setDescription(parsed.description);
          if (result.success) setWorkloadLines(result.data.lines);
        } catch {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
      setLoadedFromStorage(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  useEffect(() => {
    if (!loadedFromStorage) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ mode, description, workloadLines }),
    );
  }, [mode, description, workloadLines, loadedFromStorage]);

  function updateLine(index: number, patch: Partial<WorkloadLine>) {
    setWorkloadLines((lines) =>
      lines.map((line, lineIndex) => {
        if (lineIndex !== index) return line;
        const changedFields = Object.keys(patch) as Array<keyof WorkloadLine>;
        const inferredFields = line.inferredFields?.filter(
          (field) => !changedFields.includes(field),
        );
        return { ...line, ...patch, inferredFields };
      }),
    );
  }

  function changeProvider(index: number, provider: Provider) {
    const firstModel = getModelsByProvider(provider)[0];
    updateLine(index, {
      provider,
      model: firstModel?.id ?? "",
    });
  }

  function addLine() {
    setWorkloadLines((lines) =>
      lines.length >= 20 ? lines : [...lines, { ...initialLine }],
    );
  }

  function removeLine(index: number) {
    setWorkloadLines((lines) =>
      lines.length <= 1 ? lines : lines.filter((_, lineIndex) => lineIndex !== index),
    );
  }

  async function analyzeDescription() {
    const trimmed = description.trim();
    if (trimmed.length < 10) {
      setIntakeMessage("Add at least 10 characters so the workload can be extracted.");
      return;
    }

    setIntakeLoading(true);
    setIntakeMessage("");

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });
      const result = await response.json() as {
        lines?: WorkloadLine[];
        error?: string;
      };

      if (!response.ok || !result.lines) {
        setIntakeMessage(result.error ?? "AI extraction is unavailable. Use manual entry instead.");
        setMode("details");
        return;
      }

      const parsed = workloadSchema.safeParse({ lines: result.lines });
      if (!parsed.success) {
        setIntakeMessage("The extracted workload failed validation. Use manual entry instead.");
        setMode("details");
        return;
      }

      setWorkloadLines(parsed.data.lines);
      setMode("details");
      setIntakeMessage("Workload extracted. Review inferred fields before continuing.");
    } catch {
      setIntakeMessage("The AI request timed out or could not reach the server. Use manual entry instead.");
      setMode("details");
    } finally {
      setIntakeLoading(false);
    }
  }

  function reviewWorkload() {
    const result = workloadSchema.safeParse({ lines: workloadLines });
    if (!result.success) {
      setValidationMessage("Review the highlighted workload fields before continuing.");
      return;
    }
    setCostReport(calculateCostReport(result.data.lines));
    setValidationMessage(`${result.data.lines.length} workload line${result.data.lines.length === 1 ? "" : "s"} ready for review.`);
    window.setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function focusAnalyzer() {
    analyzerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <header className="nav-shell">
        <a className="brand" href="#top" aria-label="Costwise home">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>COSTWISE</span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#sources">Sources</a>
        </nav>
        <button className="nav-action" type="button" onClick={focusAnalyzer}>
          Analyze a workload
        </button>
      </header>

      <main id="top">
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" aria-hidden="true" />
              Free LLM cost analysis
            </p>
            <h1 id="hero-title">Find the cheaper model. Keep the quality.</h1>
            <p className="hero-lede">
              Turn your LLM usage into a defensible cost plan with model,
              caching, batch, and routing options in one report.
            </p>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={focusAnalyzer}>
                Analyze my workload <span aria-hidden="true">→</span>
              </button>
              <a className="text-link" href="#how-it-works">
                See how it works
              </a>
            </div>
            <p className="trust-line">
              <span aria-hidden="true">✓</span> No login
              <span aria-hidden="true">✓</span> Results in seconds
              <span aria-hidden="true">✓</span> No card required
            </p>
          </div>

          <aside className="report-preview" aria-label="Example savings report">
            <div className="preview-header">
              <div>
                <p className="preview-kicker">MONTHLY REPORT</p>
                <h2>Support assistant</h2>
              </div>
              <span className="live-pill">Example</span>
            </div>

            <div className="spend-grid">
              <div>
                <p>Current spend</p>
                <strong>$6,240</strong>
              </div>
              <div>
                <p>Optimised spend</p>
                <strong>$3,980</strong>
              </div>
            </div>

            <div className="saving-block">
              <div>
                <p>Potential saving</p>
                <strong>$2,260</strong>
                <span>/ month</span>
              </div>
              <div className="saving-percent">36%</div>
            </div>

            <div className="route-row">
              <div className="model-chip frontier">GPT-6.3 Astra</div>
              <div className="route-line" aria-hidden="true">
                <span />
              </div>
              <div className="model-chip efficient">GPT-6 Luna</div>
            </div>

            <div className="lever-list" aria-label="Savings by lever">
              <div>
                <span>Downgrade</span>
                <strong>$1,420</strong>
              </div>
              <div>
                <span>Caching</span>
                <strong>$520</strong>
              </div>
              <div>
                <span>Batch</span>
                <strong>$320</strong>
              </div>
            </div>
          </aside>
        </section>

        <section className="analyzer-section" id="analyzer" ref={analyzerRef}>
          <div className="section-heading">
            <p className="eyebrow">BUILD YOUR REPORT</p>
            <h2>What does your workload look like?</h2>
          </div>

          <div className="analyzer-shell">
            <div className="mode-tabs" role="tablist" aria-label="Workload input method">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "describe"}
                className={mode === "describe" ? "active" : ""}
                onClick={() => setMode("describe")}
              >
                Describe it
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "details"}
                className={mode === "details" ? "active" : ""}
                onClick={() => setMode("details")}
              >
                Enter details
              </button>
            </div>

            {mode === "describe" ? (
              <div className="describe-panel">
                <label htmlFor="workload-description">Describe your workload</label>
                <textarea
                  id="workload-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={2000}
                  rows={5}
                />
                <div className="form-footer">
                  <span role="status">{intakeMessage || `${description.length}/2,000 characters`}</span>
                  <button
                    className="primary-button compact"
                    type="button"
                    onClick={analyzeDescription}
                    disabled={intakeLoading}
                  >
                    {intakeLoading ? "Extracting..." : "Review workload"} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="details-panel">
                <div className="workload-lines">
                  {workloadLines.map((line, index) => {
                    const providerModels = getModelsByProvider(line.provider);
                    const inferredTag = (field: InferredField) =>
                      line.inferredFields?.includes(field) ? (
                        <span className="inferred-tag">Inferred</span>
                      ) : null;
                    return (
                      <fieldset className="workload-line" key={`${index}-${line.provider}`}>
                        <legend>
                          Workload line {index + 1}
                          {line.inferredFields?.length ? " — inferred values" : ""}
                        </legend>
                        {line.inferredFields?.length ? (
                          <p className="inferred-summary">
                            Inferred: {line.inferredFields.join(", ")}
                          </p>
                        ) : null}
                        {workloadLines.length > 1 && (
                          <button
                            className="remove-line"
                            type="button"
                            onClick={() => removeLine(index)}
                            aria-label={`Remove workload line ${index + 1}`}
                          >
                            Remove
                          </button>
                        )}
                        <div className="field-grid workload-grid">
                          <label>
                            Provider
                            {inferredTag("provider")}
                            <select
                              value={line.provider}
                              onChange={(event) => changeProvider(index, event.target.value as Provider)}
                            >
                              {["OpenAI", "Anthropic", "Google Gemini", "Mistral", "DeepSeek", "Together"].map((provider) => (
                                <option key={provider} value={provider}>{provider}</option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Model
                            {inferredTag("model")}
                            <select
                              value={line.model}
                              onChange={(event) => updateLine(index, { model: event.target.value })}
                            >
                              {providerModels.map((model) => (
                                <option key={model.id} value={model.id}>
                                  {model.name}{model.pricingNote ? " — pricing TODO" : ""}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Requests / month
                            {inferredTag("requestsPerMonth")}
                            <input
                              type="number"
                              value={line.requestsPerMonth}
                              min="1"
                              max="1000000000"
                              onChange={(event) => updateLine(index, { requestsPerMonth: Number(event.target.value) })}
                            />
                          </label>
                          <label>
                            Average input tokens
                            {inferredTag("averageInputTokens")}
                            <input
                              type="number"
                              value={line.averageInputTokens}
                              min="0"
                              max="1000000"
                              onChange={(event) => updateLine(index, { averageInputTokens: Number(event.target.value) })}
                            />
                          </label>
                          <label>
                            Average output tokens
                            {inferredTag("averageOutputTokens")}
                            <input
                              type="number"
                              value={line.averageOutputTokens}
                              min="0"
                              max="1000000"
                              onChange={(event) => updateLine(index, { averageOutputTokens: Number(event.target.value) })}
                            />
                          </label>
                          <label>
                            Task type
                            {inferredTag("taskType")}
                            <select
                              value={line.taskType}
                              onChange={(event) => updateLine(index, { taskType: event.target.value as TaskType })}
                            >
                              <option value="chat">Chat</option>
                              <option value="classification">Classification / extraction</option>
                              <option value="summarisation">Summarisation</option>
                              <option value="code">Code generation</option>
                              <option value="rag">RAG / Q&amp;A</option>
                              <option value="agents">Agentic / multi-step</option>
                            </select>
                          </label>
                          <label>
                            Quality requirement
                            {inferredTag("qualityRequirement")}
                            <select
                              value={line.qualityRequirement}
                              onChange={(event) => updateLine(index, { qualityRequirement: event.target.value as QualityRequirement })}
                            >
                              <option value="must-stay-frontier">Must stay frontier</option>
                              <option value="good-enough">Good enough is fine</option>
                              <option value="cheapest">Cheapest that works</option>
                            </select>
                          </label>
                          <label>
                            Repeated prefix share
                            <input
                              type="number"
                              value={line.repeatedPrefixShare * 100}
                              min="0"
                              max="100"
                              onChange={(event) => updateLine(index, { repeatedPrefixShare: Number(event.target.value) / 100 })}
                            />
                            {inferredTag("repeatedPrefixShare")}
                            <span className="field-unit">Percent of input</span>
                          </label>
                          <label>
                            Batch-eligible share
                            <input
                              type="number"
                              value={line.batchEligibleShare * 100}
                              min="0"
                              max="100"
                              onChange={(event) => updateLine(index, { batchEligibleShare: Number(event.target.value) / 100 })}
                            />
                            {inferredTag("batchEligibleShare")}
                            <span className="field-unit">Percent that can wait 24 hours</span>
                          </label>
                        </div>
                      </fieldset>
                    );
                  })}
                </div>
                {workloadLines.length < 20 && (
                  <button className="add-line" type="button" onClick={addLine}>
                    + Add workload line
                  </button>
                )}
                <div className="form-footer">
                  <span role="status">{validationMessage || "No account needed"}</span>
                  <button className="primary-button compact" type="button" onClick={reviewWorkload}>
                    Review workload <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {costReport ? <ResultsPanel report={costReport} workloadLines={workloadLines} /> : null}

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <p className="eyebrow">FROM USAGE TO ACTION</p>
            <h2>One report. Five places to save.</h2>
          </div>
          <div className="process-grid">
            <article>
              <span className="step-number">01</span>
              <h3>Describe the stack</h3>
              <p>Add a workload in plain English or enter the model details directly.</p>
            </article>
            <article>
              <span className="step-number">02</span>
              <h3>Compare the options</h3>
              <p>See quality tiers and the three cheapest defensible alternatives.</p>
            </article>
            <article>
              <span className="step-number">03</span>
              <h3>Apply the levers</h3>
              <p>Separate downgrade, caching, batch, routing, and capacity effects.</p>
            </article>
            <article>
              <span className="step-number">04</span>
              <h3>Save and share</h3>
              <p>Keep a public report URL without exposing your email or company details.</p>
            </article>
          </div>
        </section>

        <section className="sources-section" id="sources">
          <div>
            <p className="eyebrow">BUILT FOR TRUST</p>
            <h2>Every number should have a paper trail.</h2>
          </div>
          <p>
            Recommendations use published model prices and documented quality
            tiers. Estimates are labeled clearly, and the levers are never
            double-counted.
          </p>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>COSTWISE</span>
        </a>
        <p>LLM cost intelligence for engineering teams.</p>
      </footer>
    </>
  );
}
