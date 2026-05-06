import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Sign In — Lead Qualifier" };

interface Props {
  searchParams: Promise<{ message?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { message } = await searchParams;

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
          <div className="section-eyebrow">ACCOUNT ACCESS</div>
          <h2 className="section-title">Sign In</h2>
          <p className="section-desc">
            Sign in to qualify leads and view your scoring history.
          </p>
          <LoginForm message={message} />
        </section>
      </div>
    </main>
  );
}
