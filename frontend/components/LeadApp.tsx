"use client";

import { useState } from "react";
import LeadQualifier from "./LeadQualifier";
import LeadHistory from "./LeadHistory";

export default function LeadApp() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <section className="form-section">
        <div className="section-eyebrow">LEAD INTELLIGENCE</div>
        <h2 className="section-title">Qualify Your Lead</h2>
        <p className="section-desc">
          Fill in the lead details below. Our AI will score the lead using the BANT framework and return actionable
          next steps in under 30 seconds.
        </p>
        <LeadQualifier onSaved={() => setRefreshKey((k) => k + 1)} />
      </section>

      <section className="form-section" style={{ marginTop: "64px" }}>
        <LeadHistory refreshKey={refreshKey} />
      </section>
    </>
  );
}
