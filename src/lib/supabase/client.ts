import { createBrowserClient } from "@supabase/ssr";

// Vercel Supabase integration uses: SUPABASE_URL, SUPABASE_ANON_KEY
// Next.js browser requires: NEXT_PUBLIC_ prefix
// Check both patterns for compatibility
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("https://"));
}

export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.local or run: vercel env pull .env.local"
    );
  }
  return createBrowserClient(supabaseUrl!, supabaseAnonKey!);
}
