"use client";

import { useEffect, useState } from "react";

interface HistoryEntry {
  id: string;
  company_name: string;
  score: number;
  category: "Hot" | "Warm" | "Cold";
  qualified_at: string;
  created_at: string;
}

const CATEGORY_COLOR: Record<HistoryEntry["category"], string> = {
  Hot: "#ff6b50",
  Warm: "#f5a623",
  Cold: "#4fc3f7",
};

export default function LeadHistory({ refreshKey }: { refreshKey?: number }) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setEntries(data.leads ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  return (
    <div>
      <div className="section-eyebrow">LEAD HISTORY</div>
      <h2 className="section-title" style={{ marginTop: "8px" }}>Past Qualifications</h2>
      <p className="section-desc">Your last 50 qualification runs, most recent first.</p>

      <div style={{ marginTop: "16px" }}>
        {loading && (
          <div className="history-state">
            <span className="spinner" style={{ width: 16, height: 16 }} />
            <span>Loading history…</span>
          </div>
        )}

        {!loading && error && (
          <div className="error-banner">
            <span className="error-dot" />
            {error}
          </div>
        )}

        {!loading && !error && entries.length === 0 && (
          <div className="history-empty">
            No qualifications yet — run your first lead analysis above.
          </div>
        )}

        {!loading && !error && entries.length > 0 && (
          <div className="history-list">
            <div className="history-row history-header-row">
              <span className="history-col-label">Company</span>
              <span className="history-col-label">Score</span>
              <span className="history-col-label">Category</span>
              <span className="history-col-label">Date</span>
            </div>
            {entries.map((entry) => (
              <div key={entry.id} className="history-row">
                <span className="history-company">{entry.company_name}</span>
                <span
                  className="history-score"
                  style={{ color: CATEGORY_COLOR[entry.category] }}
                >
                  {entry.score}/10
                </span>
                <span
                  className="history-category"
                  style={{ color: CATEGORY_COLOR[entry.category] }}
                >
                  {entry.category.toUpperCase()}
                </span>
                <span className="history-date">
                  {new Date(entry.qualified_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
