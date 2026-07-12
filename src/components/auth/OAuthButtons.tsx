"use client";

import { useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-label="Google">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-label="Apple">
      <path d="M17.05 12.04c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.58-1.81 3.14-.46 7.78 1.3 10.33.86 1.25 1.88 2.65 3.22 2.6 1.29-.05 1.78-.83 3.34-.83 1.56 0 2 .83 3.37.81 1.39-.03 2.27-1.27 3.12-2.53.98-1.44 1.39-2.83 1.41-2.9-.03-.01-2.71-1.04-2.74-4.13zM14.63 4.59c.71-.86 1.19-2.06 1.06-3.25-1.02.04-2.26.68-2.99 1.54-.66.76-1.23 1.98-1.08 3.15 1.14.09 2.3-.58 3.01-1.44z" />
    </svg>
  );
}

function MicrosoftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-label="Microsoft">
      <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
      <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
      <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
    </svg>
  );
}

interface OAuthButtonsProps {
  redirectTo?: string;
}

export default function OAuthButtons({ redirectTo = "/dashboard" }: OAuthButtonsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleOAuth = async (provider: "google" | "azuread" | "apple") => {
    if (!configured) {
      setError("Supabase not configured. Run: vercel env pull .env.local");
      return;
    }
    setLoading(provider);
    setError(null);

    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: provider as any,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (oauthError) {
        console.error(`OAuth ${provider} error:`, oauthError.message);
        setError(oauthError.message);
        setLoading(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection failed");
      setLoading(null);
    }
  };

  const providers = [
    { id: "google" as const, label: "Google", Icon: GoogleIcon },
    { id: "azuread" as const, label: "Microsoft", Icon: MicrosoftIcon },
    { id: "apple" as const, label: "Apple", Icon: AppleIcon },
  ];

  return (
    <>
      {error && (
        <div className="mb-4 rounded-lg border border-risk-red/20 bg-risk-red/5 px-4 py-3 text-sm text-risk-red">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {providers.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => handleOAuth(id)}
            disabled={loading !== null}
            aria-label={`Continue with ${label}`}
            className="flex items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] py-2.5 transition-all hover:border-white/[0.15] hover:bg-white/[0.05] disabled:opacity-50"
            style={{ cursor: loading !== null ? "not-allowed" : "pointer" }}
          >
            {loading === id ? (
              <span className="text-xs text-fg-muted">...</span>
            ) : (
              <Icon className="h-5 w-5" />
            )}
          </button>
        ))}
      </div>
    </>
  );
}
