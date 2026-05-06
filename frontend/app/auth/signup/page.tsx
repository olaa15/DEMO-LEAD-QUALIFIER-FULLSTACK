import SignupForm from "@/components/auth/SignupForm";

export const metadata = { title: "Create Account — Lead Qualifier" };

export default function SignupPage() {
  return (
    <main className="page-root">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      <div className="auth-page-container">
        <header className="page-header">
          <div className="logo-mark">LQ</div>
          <div className="header-text">
            <h1 className="page-title">Lead Qualifier</h1>
            <p className="page-subtitle">AI-powered BANT analysis · Powered by Claude</p>
          </div>
        </header>

        <div className="header-rule" />

        <section className="form-section">
          <div className="section-eyebrow">GET STARTED</div>
          <h2 className="section-title">Create Account</h2>
          <p className="section-desc">
            Create a free account to start qualifying leads with AI.
          </p>
          <SignupForm />
        </section>
      </div>
    </main>
  );
}
