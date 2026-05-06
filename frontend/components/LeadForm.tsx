"use client";

import { useState, useEffect, useRef } from "react";
import { LeadPayload, QualificationResult } from "@/lib/types";

interface LeadFormProps {
  onResult: (result: QualificationResult) => void;
  onSaved?: () => void;
}

const INITIAL: LeadPayload = {
  companyName: "",
  contactName: "",
  email: "",
  companySize: "1-10",
  industry: "",
  estimatedBudget: 0,
  timeline: "immediate",
  painPoints: "",
  additionalNotes: "",
};

type AnalysisState = "idle" | "submitting" | "polling" | "done" | "error";

const POLLING_STATUS_DONE = new Set(["COMPLETED", "FAILED", "CANCELED", "TIMED_OUT", "CRASHED", "SYSTEM_FAILURE"]);
const POLLING_STATUS_OK = "COMPLETED";

export default function LeadForm({ onResult, onSaved }: LeadFormProps) {
  const [form, setForm] = useState<LeadPayload>(INITIAL);
  const [state, setState] = useState<AnalysisState>("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function set<K extends keyof LeadPayload>(key: K, value: LeadPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("submitting");
    setStatusMsg("Sending lead to analysis engine…");

    try {
      const res = await fetch("/api/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to trigger analysis");

      const { runId } = data;
      setState("polling");
      setStatusMsg("Analysis running — this takes ~30 seconds…");

      intervalRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/qualify/status?runId=${runId}`);
          const statusData = await statusRes.json();

          if (!statusRes.ok) throw new Error(statusData.error ?? "Status check failed");

          if (POLLING_STATUS_DONE.has(statusData.status)) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;

            if (statusData.status === POLLING_STATUS_OK) {
              setState("done");
              onResult(statusData.output);
              fetch("/api/qualify/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lead: form, result: statusData.output }),
              })
                .then(() => onSaved?.())
                .catch((e) => console.warn("Failed to save lead:", e));
            } else {
              setState("error");
              setError(`Analysis ${statusData.status.toLowerCase()}. Please try again.`);
            }
          }
        } catch (err) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setState("error");
          setError(err instanceof Error ? err.message : "Polling failed");
        }
      }, 2000);
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Submission failed");
    }
  }

  const isAnalyzing = state === "submitting" || state === "polling";

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <div className="form-grid">
        {/* Column 1 */}
        <div className="field-group">
          <label className="field-label">Company Name</label>
          <input
            className="field-input"
            type="text"
            required
            placeholder="Acme Corp"
            value={form.companyName}
            onChange={(e) => set("companyName", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Contact Name</label>
          <input
            className="field-input"
            type="text"
            required
            placeholder="Jane Smith"
            value={form.contactName}
            onChange={(e) => set("contactName", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Email</label>
          <input
            className="field-input"
            type="email"
            required
            placeholder="jane@acme.com"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Industry</label>
          <input
            className="field-input"
            type="text"
            required
            placeholder="SaaS / B2B Software"
            value={form.industry}
            onChange={(e) => set("industry", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        {/* Column 2 */}
        <div className="field-group">
          <label className="field-label">Company Size</label>
          <select
            className="field-input field-select"
            required
            value={form.companySize}
            onChange={(e) => set("companySize", e.target.value as LeadPayload["companySize"])}
            disabled={isAnalyzing}
          >
            <option value="1-10">1–10 employees</option>
            <option value="11-50">11–50 employees</option>
            <option value="51-200">51–200 employees</option>
            <option value="201-1000">201–1000 employees</option>
            <option value="1000+">1000+ employees</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Estimated Budget (USD)</label>
          <div className="budget-wrapper">
            <span className="budget-prefix">$</span>
            <input
              className="field-input budget-input"
              type="number"
              required
              min={0}
              placeholder="48000"
              value={form.estimatedBudget || ""}
              onChange={(e) => set("estimatedBudget", Number(e.target.value))}
              disabled={isAnalyzing}
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">Purchase Timeline</label>
          <select
            className="field-input field-select"
            required
            value={form.timeline}
            onChange={(e) => set("timeline", e.target.value as LeadPayload["timeline"])}
            disabled={isAnalyzing}
          >
            <option value="immediate">Immediate</option>
            <option value="1-3months">1–3 months</option>
            <option value="3-6months">3–6 months</option>
            <option value="6months+">6+ months</option>
          </select>
        </div>

        {/* Full-width fields */}
        <div className="field-group field-full">
          <label className="field-label">Pain Points</label>
          <textarea
            className="field-input field-textarea"
            required
            rows={4}
            placeholder="Describe the key challenges this lead is trying to solve…"
            value={form.painPoints}
            onChange={(e) => set("painPoints", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        <div className="field-group field-full">
          <label className="field-label">
            Additional Notes <span className="label-optional">(optional)</span>
          </label>
          <textarea
            className="field-input field-textarea"
            rows={3}
            placeholder="Authority level, competing vendors, previous interactions…"
            value={form.additionalNotes}
            onChange={(e) => set("additionalNotes", e.target.value)}
            disabled={isAnalyzing}
          />
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span className="error-dot" />
          {error}
        </div>
      )}

      <div className="form-footer">
        {isAnalyzing ? (
          <div className="analyzing-row">
            <span className="spinner" />
            <span className="analyzing-text">{statusMsg}</span>
          </div>
        ) : (
          <button type="submit" className="submit-btn" disabled={state === "done"}>
            <span className="btn-label">Analyze Lead</span>
            <span className="btn-arrow">→</span>
          </button>
        )}
      </div>
    </form>
  );
}
