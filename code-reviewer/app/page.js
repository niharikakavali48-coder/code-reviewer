"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { MAX_CHARS, LANGUAGES, FOCUSES, validate } from "../lib/limits";

const SAMPLE = `def get_user(db, username):
    query = "SELECT * FROM users WHERE name = '" + username + "'"
    return db.execute(query).fetchone()

def average(numbers):
    return sum(numbers) / len(numbers)`;

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("Auto-detect");
  const [focus, setFocus] = useState("all");
  const [review, setReview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef(null);
  const tooLong = code.length > MAX_CHARS;

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    const invalid = validate(code);
    if (invalid) return setError(invalid);

    setError("");
    setReview("");
    setCopied(false);
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let received = false;

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, focus }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || `Request failed (${res.status}). Please try again.`);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (chunk) received = true;
        setReview((prev) => prev + chunk);
      }
      if (!received) setError("The AI returned an empty response. Please try again.");
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(received
          ? "The connection was interrupted, so this review is incomplete. Please try again."
          : "Something went wrong while getting the review. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(review);
      setCopied(true);
    } catch {
      setError("Could not copy. Select the text and copy it manually.");
    }
  }

  return (
    <main>
      <header>
        <span className="badge">✨ AI-powered code review</span>
        <h1>CodeLens</h1>
        <p>Paste a function or file. Get a review of what could break and how to fix it.</p>
        <ul className="chips">
          <li>🐞 Bugs</li>
          <li>🔒 Security</li>
          <li>⚡ Performance</li>
          <li>📖 Readability</li>
        </ul>
      </header>

      <div className="grid">
        <form onSubmit={handleSubmit} noValidate>
          <div className="row">
            <label>Language
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label>Focus
              <select value={focus} onChange={(e) => setFocus(e.target.value)}>
                {Object.entries(FOCUSES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </label>
          </div>

          <textarea
            aria-label="Code to review"
            aria-invalid={tooLong}
            placeholder="Paste your code here…"
            spellCheck={false}
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
          />
          <div className="meta">
            <button type="button" className="link" onClick={() => { setCode(SAMPLE); setError(""); }}>Load example</button>
            <span className={tooLong ? "over" : ""}>
              {code.length.toLocaleString("en-US")} / {MAX_CHARS.toLocaleString("en-US")}
            </span>
          </div>

          {error && <div className="error" role="alert">{error}</div>}

          <div className="row">
            <button type="submit" disabled={loading}>{loading ? "Reviewing…" : "Review code"}</button>
            {loading && <button type="button" className="secondary" onClick={() => abortRef.current?.abort()}>Stop</button>}
          </div>
        </form>

        <section aria-busy={loading}>
          <div className="meta">
            <h2>Review</h2>
            {review && !loading && <button type="button" className="link" onClick={copy}>{copied ? "Copied" : "Copy"}</button>}
          </div>
          {loading && <p className="status" role="status"><span className="spinner" /> {review ? "Writing the review…" : "Reading your code…"}</p>}
          {!loading && !review && (
            <div className="empty">
              <span aria-hidden="true">🔍</span>
              <p>Your review will appear here.</p>
            </div>
          )}
          <div className="output"><ReactMarkdown>{review}</ReactMarkdown></div>
        </section>
      </div>
    </main>
  );
}
