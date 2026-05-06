"use client";

import { useState } from "react";
import LeadForm from "./LeadForm";
import QualificationResult from "./QualificationResult";
import { QualificationResult as QRType } from "@/lib/types";

interface LeadQualifierProps {
  onSaved?: () => void;
  onLimitReached?: (count: number) => void;
  disableForm?: boolean;
}

export default function LeadQualifier({ onSaved, onLimitReached, disableForm }: LeadQualifierProps) {
  const [result, setResult] = useState<QRType | null>(null);

  function handleResult(r: QRType) {
    setResult(r);
    setTimeout(() => {
      document.getElementById("result-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  function handleReset() {
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <LeadForm
        onResult={handleResult}
        onSaved={onSaved}
        onLimitReached={onLimitReached}
        disableForm={disableForm}
      />
      {result && (
        <div id="result-section" className="result-section-wrapper">
          <div className="result-section-heading">
            <span className="result-label-tag">ANALYSIS COMPLETE</span>
          </div>
          <QualificationResult result={result} onReset={handleReset} />
        </div>
      )}
    </>
  );
}
