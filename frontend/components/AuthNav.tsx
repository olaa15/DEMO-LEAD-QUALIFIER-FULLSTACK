"use client";

import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthNavProps {
  userEmail: string;
}

export default function AuthNav({ userEmail }: AuthNavProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div className="auth-nav">
      <span className="auth-user-email">{userEmail}</span>
      <button className="auth-logout-btn" onClick={handleLogout}>
        Sign out
      </button>
    </div>
  );
}
