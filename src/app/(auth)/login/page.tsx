"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Activity, Mail, Lock, ArrowRight, Home } from "lucide-react";
import OAuthButtons from "@/components/auth/OAuthButtons";
import { safeInternalRedirect } from '@/lib/auth/redirect';

const authErrorMessages: Record<string, string> = {
  auth_failed: 'Email verification failed or the link has expired. Please sign in or register again to receive a new confirmation email.',
  auth_callback_missing: 'The authentication link is invalid. Please sign in or request a new confirmation email.',
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeInternalRedirect(searchParams.get('redirect'));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => authErrorMessages[searchParams.get('error') ?? ''] ?? null);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        router.push(redirectTo);
        router.refresh();
      }
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Authentication is unavailable.');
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
            <h1 className="text-2xl font-bold text-fg">Welcome Back</h1>
            <p className="mt-1 text-sm text-fg-muted">Sign in to your Dual-Rhythm Architecture™ account</p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-risk-red/20 bg-risk-red/5 px-4 py-3 text-sm text-risk-red">
              {error}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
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
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="input-field pl-10" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{ cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="text-xs text-fg-subtle">Or continue with</span>
            <div className="h-px flex-1 bg-white/[0.06]" />
          </div>

          <OAuthButtons redirectTo={redirectTo} />

          <p className="mt-6 text-center text-sm text-fg-muted">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium text-primary transition-colors hover:text-primary-300">Sign up</Link>
          </p>
          <p className="mt-2 text-center text-xs">
            <Link href="/forgot-password" className="text-fg-subtle transition-colors hover:text-fg-muted">Forgot your password?</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-bg"><div className="text-fg-muted">Loading...</div></div>}>
      <LoginForm />
    </Suspense>
  );
}
