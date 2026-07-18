"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Activity, Mail, Lock, ArrowRight, Home } from "lucide-react";
import OAuthButtons from "@/components/auth/OAuthButtons";
import { authCallbackUrl } from "@/lib/auth/callback-url";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authCallbackUrl('/dashboard') } });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
      if (data.user) setConfirmationSent(true);
      setLoading(false);
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Registration is unavailable.');
      setLoading(false);
    }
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
            <h1 className="text-2xl font-bold text-fg">Create Account</h1>
            <p className="mt-1 text-sm text-fg-muted">Start measuring your structural stability</p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-risk-red/20 bg-risk-red/5 px-4 py-3 text-sm text-risk-red">
              {error}
            </div>
          )}

          {confirmationSent ? <div className="rounded-lg border border-risk-green/20 bg-risk-green/5 px-4 py-4 text-sm text-fg-muted">Check your email to confirm your account, then return to sign in.</div> : <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg-muted">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@company.com" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg-muted">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="Min. 6 characters" className="input-field pl-10" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{ cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Creating account..." : "Create Account"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="text-xs text-fg-subtle">Or sign up with</span>
            <div className="h-px flex-1 bg-white/[0.06]" />
          </div>

          <OAuthButtons redirectTo="/dashboard" />

          <p className="mt-6 text-center text-sm text-fg-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary transition-colors hover:text-primary-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
