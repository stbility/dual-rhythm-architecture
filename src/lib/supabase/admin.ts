import { createClient } from '@supabase/supabase-js';
import { firstEnvironmentValue } from '@/lib/config/environment';
import { requireOfficialSupabaseUrl } from './config';

export function createAdminClient() {
  const url = requireOfficialSupabaseUrl(firstEnvironmentValue(['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL']));
  const secretKey = firstEnvironmentValue(['SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY']);
  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  });
}
