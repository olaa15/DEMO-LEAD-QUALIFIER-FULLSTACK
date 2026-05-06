import { createSupabaseServerClient } from "@/lib/supabase/server";
import AuthNav from "@/components/AuthNav";
import LeadApp from "@/components/LeadApp";

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="page-root">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      <div className="page-container">
        <header className="page-header">
          <div className="logo-mark">LQ</div>
          <div className="header-text">
            <h1 className="page-title">Lead Qualifier</h1>
            <p className="page-subtitle">AI-powered BANT analysis · Powered by Claude</p>
          </div>
          <AuthNav userEmail={user?.email ?? ""} />
        </header>

        <div className="header-rule" />

        <LeadApp />
      </div>
    </main>
  );
}
