"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface AuthAwareCtaProps {
  /** Label shown on the button, e.g. "Start Quick Score". */
  label: string;
  /** Extra classes merged onto the primary button. */
  className?: string;
}

/**
 * Landing-page primary CTA that routes by auth state:
 * guests go to /register, signed-in users go straight to the assessment
 * wizard — otherwise the middleware bounces them from /register back to
 * /dashboard and the button appears broken.
 */
export default function AuthAwareCta({ label, className }: AuthAwareCtaProps) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setSignedIn(Boolean(user));
    }).catch(() => {});
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <Link
      href={signedIn ? "/dashboard/assessment" : "/register"}
      className={`btn-primary group${className ? ` ${className}` : ""}`}
    >
      {label}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
