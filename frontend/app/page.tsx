import { createSupabaseServerClient } from "@/lib/supabase/server";
import AuthNav from "@/components/AuthNav";
import LeadApp from "@/components/LeadApp";

interface Props {
  searchParams: Promise<{ billing?: string }>;
}

export default async function Home({ searchParams }: Props) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { billing } = await searchParams;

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

        <LeadApp billingMessage={billing} />
      </div>
    </main>
  );
}
