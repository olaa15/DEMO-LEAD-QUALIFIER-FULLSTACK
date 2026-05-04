"use client";

import type { QualificationResult } from "@/lib/types";

interface Props {
  result: QualificationResult;
  onReset: () => void;
}

const CATEGORY_CONFIG = {
  Hot: {
    label: "HOT",
    color: "#ff4d2e",
    bg: "rgba(255,77,46,0.12)",
    border: "rgba(255,77,46,0.4)",
    glow: "0 0 32px rgba(255,77,46,0.25)",
  },
  Warm: {
    label: "WARM",
    color: "#f5a623",
    bg: "rgba(245,166,35,0.12)",
    border: "rgba(245,166,35,0.4)",
    glow: "0 0 32px rgba(245,166,35,0.2)",
  },
  Cold: {
    label: "COLD",
    color: "#4fc3f7",
    bg: "rgba(79,195,247,0.12)",
    border: "rgba(79,195,247,0.4)",
    glow: "0 0 32px rgba(79,195,247,0.18)",
  },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function QualificationResult({ result, onReset }: Props) {
  const cfg = CATEGORY_CONFIG[result.category];

  return (
    <div className="result-card" style={{ boxShadow: cfg.glow, borderColor: cfg.border }}>
      {/* Header row */}
      <div className="result-header">
        <div className="score-block">
          <span className="score-label">BANT SCORE</span>
          <span className="score-number" style={{ color: cfg.color }}>
            {result.score}
            <span className="score-denom">/10</span>
          </span>
        </div>

        <div className="category-badge" style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.color }}>
          <span className="badge-dot" style={{ background: cfg.color }} />
          {cfg.label}
        </div>
      </div>

      {/* Divider */}
      <div className="result-divider" style={{ background: cfg.border }} />

      {/* Reasoning */}
      <div className="result-section">
        <p className="section-heading">REASONING</p>
        <p className="reasoning-text">{result.reasoning}</p>
      </div>

      {/* Next steps */}
      <div className="result-section">
        <p className="section-heading">NEXT STEPS</p>
        <ol className="next-steps-list">
          {result.nextSteps.map((step, i) => (
            <li key={i} className="next-step-item">
              <span className="step-number" style={{ color: cfg.color }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="step-text">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Footer */}
      <div className="result-footer">
        <span className="qualified-at">Qualified {formatDate(result.qualifiedAt)}</span>
        <button className="reset-btn" onClick={onReset}>
          Analyze another lead →
        </button>
      </div>
    </div>
  );
}
