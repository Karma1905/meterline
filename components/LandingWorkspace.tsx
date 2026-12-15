"use client";

import { useRef, useState } from "react";

export default function LandingWorkspace() {
  const [mode, setMode] = useState<"describe" | "details">("describe");
  const [description, setDescription] = useState(
    "We run a support chatbot on GPT-4o for about 40,000 chats a month.",
  );
  const analyzerRef = useRef<HTMLElement>(null);

  function focusAnalyzer() {
    analyzerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <header className="nav-shell">
        <a className="brand" href="#top" aria-label="Meterline home">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>METERLINE</span>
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
              <div className="model-chip frontier">GPT-4o</div>
              <div className="route-line" aria-hidden="true">
                <span />
              </div>
              <div className="model-chip efficient">GPT-4o mini</div>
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
                  <span>{description.length}/2,000 characters</span>
                  <button className="primary-button compact" type="button">
                    Review workload <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="details-panel">
                <div className="field-grid">
                  <label>
                    Provider
                    <select defaultValue="OpenAI">
                      <option>OpenAI</option>
                      <option>Anthropic</option>
                      <option>Google Gemini</option>
                      <option>Mistral</option>
                      <option>DeepSeek</option>
                      <option>Groq</option>
                    </select>
                  </label>
                  <label>
                    Model
                    <select defaultValue="GPT-4o">
                      <option>GPT-4o</option>
                      <option>GPT-4o mini</option>
                    </select>
                  </label>
                  <label>
                    Requests / month
                    <input type="number" defaultValue="40000" min="1" />
                  </label>
                  <label>
                    Task type
                    <select defaultValue="chat">
                      <option value="chat">Chat</option>
                      <option value="classification">Classification / extraction</option>
                      <option value="summarisation">Summarisation</option>
                      <option value="code">Code generation</option>
                      <option value="rag">RAG / Q&amp;A</option>
                      <option value="agents">Agentic / multi-step</option>
                    </select>
                  </label>
                </div>
                <div className="form-footer">
                  <span>No account needed</span>
                  <button className="primary-button compact" type="button">
                    Review workload <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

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
          <span className="brand-mark" aria-hidden="true">M</span>
          <span>METERLINE</span>
        </a>
        <p>LLM cost intelligence for engineering teams.</p>
      </footer>
    </>
  );
}
