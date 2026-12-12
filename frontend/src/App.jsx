import React, { useRef, useState } from "react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL?.trim() ||
  "https://clauseguard-india-1.onrender.com").replace(/\/+$/, "");
const API_URL = API_BASE_URL + "/api";
const PRESETS = [
  {
    name: "Mumbai Commercial Lease",
    question: "What costs and exit restrictions should the tenant review?",
    text: `Commercial Lease · Andheri East, Mumbai
1. Premises and term. Lotus Workspace LLP leases Unit 304 to Harbor Retail Pvt Ltd for 36 months from 1 April 2026.
2. Rent and deposit. Rent is ₹1,85,000 per month plus applicable GST, due by the fifth day of each month by bank transfer. Tenant pays a refundable deposit of INR 11,10,000 on signing. Rent increases by 5% after each 12-month period.
3. Lock-in. Tenant may not terminate during the first 18 months. If tenant vacates early, landlord may claim rent for the unexpired lock-in and apply the deposit toward that sum.
4. Handover. After the lock-in either party may terminate with 90 days' written notice. Landlord must return the deposit within 45 days after vacant possession, less unpaid rent and reasonable repair costs.`,
  },
  {
    name: "Employment Offer",
    question: "Which provisions could affect the employee after resignation?",
    text: `Employment Offer · Bengaluru
1. Role. Cedar Analytics Pvt Ltd offers Meera Rao the role of Senior Analyst, starting 15 June 2026.
2. Pay. Annual fixed compensation is INR 18,00,000, paid in monthly instalments and subject to statutory deductions. A discretionary annual bonus may be paid under company policy.
3. Probation and notice. The first six months are probation. Either party may end employment on 15 days' written notice during probation or 60 days' written notice after confirmation.
4. Training and restrictions. Resignation within 12 months of completing company-funded certification requires repayment of ₹75,000. For 12 months after separation, the employee shall not work for a direct competitor anywhere in India.
5. Acceptance. Sign and return this offer by 29 May 2026.`,
  },
  {
    name: "Breach Notice",
    question: "What payment and cure deadlines does the notice actually state?",
    text: `Notice of Alleged Breach · Pune · 10 August 2026
To: Deccan Components LLP
From: Banyan Engineering Pvt Ltd

Under clause 6.2 of the supply agreement dated 2 February 2026, 500 machined housings were due on 31 July 2026. We record delivery of 320 units and allege a shortfall of 180 units.

Under clause 12.1, deliver the outstanding units within 10 business days of receipt of this notice. Confirm your delivery plan in writing within three business days of receipt. Banyan reserves its rights under clause 12.3 to terminate the agreement if the breach remains uncured. Banyan states that its estimated additional procurement cost is ₹2,40,000 and reserves the right to claim that cost.`,
  },
];

export default function App() {
  const [activePreset, setActivePreset] = useState(null);
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInput = useRef(null);

  function choosePreset(preset) {
    setText(preset.text);
    setQuestion(preset.question);
    setActivePreset(preset.name);
    fileInput.current.value = "";
    setResult(null);
    setError("");
  }

  async function loadPdf(event) {
    const file = event.target.files[0];
    if (!file) return;
    setError("");
    if (!/\.pdf$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
      setError("Choose a PDF no larger than 10 MB.");
      fileInput.current.value = "";
      return;
    }
    const form = new FormData();
    form.append("file", file);
    setExtracting(true);
    try {
      const response = await fetch(API_URL + "/extract", { method: "POST", body: form });
      const payload = await response.json().catch(() => null);
      if (!response.ok || typeof payload?.text !== "string") {
        setError(typeof payload?.detail === "string" ? payload.detail : "Could not extract text from the PDF.");
        fileInput.current.value = "";
        return;
      }
      if (activePreset) setQuestion("");
      setText(payload.text);
      setActivePreset(null);
      setResult(null);
    } catch {
      setError(`Could not reach ${API_BASE_URL} to read the PDF. Try again in a moment.`);
      fileInput.current.value = "";
    } finally {
      setExtracting(false);
    }
  }

  async function scan(event) {
    event.preventDefault();
    if (loading || extracting) return;
    setError("");
    setResult(null);
    if (!text.trim()) {
      setError("Paste document text or choose a PDF to scan.");
      return;
    }
    const form = new FormData();
    form.append("text", text);
    form.append("question", question);
    setLoading(true);
    try {
      const response = await fetch(API_URL + "/analyze", { method: "POST", body: form });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(typeof payload?.detail === "string" ? payload.detail : `The scan failed (HTTP ${response.status}).`);
        return;
      }
      if (!payload) {
        setError("The server returned an unreadable response.");
        return;
      }
      setResult(payload);
    } catch {
      setError(`Could not reach ${API_BASE_URL} to scan the document. Try again in a moment.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="workspace">
      <header className="folio">
        <a className="monogram" href="https://clauseguard-india.adaptionlabs.app/" aria-label="ClauseGuard India home">CG</a>
        <div>
          <h1><a href="https://clauseguard-india.adaptionlabs.app/">ClauseGuard India</a></h1>
          <p>AI Contract &amp; Policy Risk Analyzer</p>
        </div>
      </header>

      <div className="desk-layout">
        <section className="paper intake" aria-labelledby="intake-title" tabIndex={0}>
          <h2 id="intake-title">Document intake</h2>
          <form onSubmit={scan}>
            <fieldset disabled={loading || extracting}>
              <legend>Try a sample document</legend>
              <div className="presets">
                {PRESETS.map((preset) => (
                  <button type="button" key={preset.name} aria-pressed={activePreset === preset.name}
                    onClick={() => choosePreset(preset)}>{preset.name}</button>
                ))}
              </div>
              <label htmlFor="document">Document text</label>
              <textarea id="document" rows="12" maxLength={40000} value={text}
                placeholder="Paste contract, policy or notice text…"
                onChange={(event) => { setText(event.target.value); setActivePreset(null); }} />
              <label htmlFor="question">Review question <span>Optional</span></label>
              <input id="question" type="text" maxLength={1000} value={question}
                placeholder="What should the reviewer look for?"
                onChange={(event) => { setQuestion(event.target.value); setActivePreset(null); }} />
              <label htmlFor="pdf">Attach a PDF <span>Optional</span></label>
              <input id="pdf" type="file" accept="application/pdf,.pdf" ref={fileInput}
                aria-describedby="pdf-help"
                onChange={loadPdf} />
              <p className="field-help" id="pdf-help">Text-based PDFs up to 10 MB and 100 pages. Uploading replaces the document text, which you can edit before scanning.</p>
              {extracting && <p className="field-help" role="status">Reading PDF…</p>}
              <button className="scan" type="submit">{loading ? "Scanning…" : "Scan document"}</button>
            </fieldset>
          </form>
          {error && <p className="error" role="alert">{error}</p>}
        </section>

        <section className="report" aria-labelledby="report-title" aria-busy={loading} tabIndex={0}>
          <h2 id="report-title">Review ledger</h2>
          <div role="status" className={result ? "sr-only" : "report-status"}>
            {loading ? "Reviewing the document with Adaption…" : result ? "Analysis complete." : "Scan a document to fill the review ledger."}
          </div>
          <div className="cards">
            <article className="paper ledger"><h3>1. Summary</h3>{result && <p>{result.summary}</p>}</article>
            <article className="paper ledger"><h3>2. Key Terms &amp; Deadlines</h3>
              {result && <ul>{result.key_terms.map((term, index) => <li key={index}>{term}</li>)}</ul>}
            </article>
            <article className="paper ledger"><h3>3. Risk Level</h3>
              {result && <><span className={`risk risk-${result.risk_level.toLowerCase()}`}>{result.risk_level}</span><p>{result.risk_rationale}</p></>}
            </article>
            <article className="paper ledger"><h3>4. Flagged Clauses &amp; Rationale</h3>
              {result && <ul>{result.flagged_clauses.map((clause, index) => <li key={index}>{clause}</li>)}</ul>}
            </article>
          </div>
        </section>
      </div>
      <footer>For informational review only. This tool does not provide legal advice. Submitted text is sent to Adaption for analysis.</footer>
    </main>
  );
}
