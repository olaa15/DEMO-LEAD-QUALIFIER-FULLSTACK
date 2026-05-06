"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error: authError } = await supabase.auth.signUp({ email, password });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/auth/login?message=check-email");
  }

  return (
    <form onSubmit={handleSubmit} className="form-card auth-form">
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
            autoComplete="new-password"
          />
        </div>

        <div className="field-group field-full">
          <label className="field-label">Confirm Password</label>
          <input
            className="field-input"
            type="password"
            required
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={loading}
            autoComplete="new-password"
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
          <span className="btn-label">{loading ? "Creating account…" : "Create Account"}</span>
          {!loading && <span className="btn-arrow">→</span>}
        </button>
      </div>

      <p className="auth-switch-text">
        Already have an account?{" "}
        <Link href="/auth/login" className="auth-link">
          Sign in
        </Link>
      </p>
    </form>
  );
}
