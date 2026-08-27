"use client";

import { FormEvent, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type ResearchResponse = {
  research_id: string;
  question: string;
  status: string;
  created_at: string;
};

export default function Home() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/research`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error("Research request could not be started.");
      }

      setResult((await response.json()) as ResearchResponse);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="research-shell">
      <header className="topbar">
        <div className="brand-mark"><span>AR</span> Autonomous Researcher</div>
        <div className="system-status"><span className="status-dot" /> System ready</div>
      </header>

      <main className="workspace">
        <section className="intro">
          <p className="eyebrow">Research desk / 01</p>
          <h1>Ask a question.<br /><em>Get the evidence.</em></h1>
          <p className="lede">A coordinated panel of AI researchers will find sources, challenge claims, and assemble a report you can trace back to the evidence.</p>
        </section>

        <section className="research-panel" aria-label="Start research">
          <div className="panel-label"><span>01</span> New investigation</div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="question">What would you like to understand?</label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Example: How is remote work changing productivity in 2026?"
              minLength={10}
              maxLength={1000}
              required
            />
            <div className="form-footer">
              <span>{question.length}/1000</span>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Starting..." : "Start research"}<span aria-hidden="true">-&gt;</span>
              </button>
            </div>
          </form>
          {error && <p className="error-message" role="alert">{error}</p>}
          {result && (
            <div className="queued-result" role="status">
              <span className="result-icon">OK</span>
              <div><strong>Investigation queued</strong><p>Run {result.research_id.slice(0, 8)} is ready for the research agents.</p></div>
            </div>
          )}
        </section>

        <section className="agent-strip" aria-label="Research agents">
          {["Search", "Fact-check", "Compare", "Synthesize"].map((agent, index) => (
            <div className="agent" key={agent}><span>0{index + 1}</span><b>{agent}</b></div>
          ))}
        </section>
      </main>
    </div>
  );
}
