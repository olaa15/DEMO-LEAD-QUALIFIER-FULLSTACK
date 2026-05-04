import LeadQualifier from "@/components/LeadQualifier";

export default function Home() {
  return (
    <main className="page-root">
      {/* Ambient background shapes */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      <div className="page-container">
        {/* Header */}
        <header className="page-header">
          <div className="logo-mark">LQ</div>
          <div className="header-text">
            <h1 className="page-title">Lead Qualifier</h1>
            <p className="page-subtitle">AI-powered BANT analysis · Powered by Claude</p>
          </div>
          <div className="header-badge">
            <span className="pulse-dot" />
            Live
          </div>
        </header>

        <div className="header-rule" />

        {/* Form section */}
        <section className="form-section">
          <div className="section-eyebrow">LEAD INTELLIGENCE</div>
          <h2 className="section-title">Qualify Your Lead</h2>
          <p className="section-desc">
            Fill in the lead details below. Our AI will score the lead using the BANT framework and return actionable
            next steps in under 30 seconds.
          </p>
          <LeadQualifier />
        </section>
      </div>
    </main>
  );
}
