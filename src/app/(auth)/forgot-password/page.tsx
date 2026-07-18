"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Activity, Mail, ArrowRight, Home, CheckCircle } from "lucide-react";
import { authCallbackUrl } from "@/lib/auth/callback-url";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: authCallbackUrl('/update-password'),
    });

    if (error) {
      console.error("Reset password error:", error.message);
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4">
      <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-fg-subtle transition-colors hover:text-fg">
          <Home className="h-4 w-4" />
          Back to home
        </Link>

        <div className="glass-panel animate-slide-up p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-700 shadow-glow">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-fg">Reset Password</h1>
            <p className="mt-1 text-sm text-fg-muted">We will send you a reset link</p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-risk-red/20 bg-risk-red/5 px-4 py-3 text-sm text-risk-red">
              {error}
            </div>
          )}

          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-risk-green/10">
                <CheckCircle className="h-6 w-6 text-risk-green" />
              </div>
              <p className="text-sm font-medium text-fg">Check your email</p>
              <p className="mt-1 text-xs text-fg-muted">
                We have sent a password reset link to {email}
              </p>
              <Link href="/login" className="btn-ghost mt-6">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-fg-muted">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@company.com" className="input-field pl-10" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full" style={{ cursor: loading ? "not-allowed" : "pointer" }}>
                {loading ? "Sending..." : "Send Reset Link"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-fg-muted">
            Remember your password?{" "}
            <Link href="/login" className="font-medium text-primary transition-colors hover:text-primary-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
