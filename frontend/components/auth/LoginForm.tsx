"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginForm({ message }: { message?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="form-card auth-form">
      {message === "check-email" && (
        <div className="auth-info-banner">
          <span className="auth-info-dot" />
          Account created — check your email to confirm, then sign in.
        </div>
      )}

      <div className="form-grid auth-form-grid">
        <div className="field-group field-full">
          <label className="field-label">Email</label>
          <input
            className="field-input"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            autoComplete="email"
          />
        </div>

        <div className="field-group field-full">
          <label className="field-label">Password</label>
          <input
            className="field-input"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            autoComplete="current-password"
          />
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span className="error-dot" />
          {error}
        </div>
      )}

      <div className="form-footer">
        <button type="submit" className="submit-btn" disabled={loading}>
          {loading && <span className="spinner" />}
          <span className="btn-label">{loading ? "Signing in…" : "Sign In"}</span>
          {!loading && <span className="btn-arrow">→</span>}
        </button>
      </div>

      <p className="auth-switch-text">
        No account?{" "}
        <Link href="/auth/signup" className="auth-link">
          Create one
        </Link>
      </p>
    </form>
  );
}
