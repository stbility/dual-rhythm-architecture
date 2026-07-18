import { createAdminClient } from '@/lib/supabase/admin';
import { isOfficialSupabaseUrl, OFFICIAL_SUPABASE_PROJECT_NAME } from '@/lib/supabase/config';
import { logEvent } from '@/lib/observability/log';
import { evaluateReadiness } from '@/lib/api/readiness';
import { hasEnvironmentValue } from '@/lib/config/environment';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const startedAt = Date.now();
  const requestId = request.headers.get('x-vercel-id') ?? crypto.randomUUID();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const adminKey = hasEnvironmentValue('SUPABASE_SECRET_KEY') || hasEnvironmentValue('SUPABASE_SERVICE_ROLE_KEY');
  const configuration = {
    supabase: isOfficialSupabaseUrl(supabaseUrl) && Boolean(adminKey),
    stripe: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PROFESSIONAL_PRICE_ID', 'STRIPE_TEAM_PRICE_ID'].every(hasEnvironmentValue),
    resend: ['RESEND_API_KEY', 'REPORT_EMAIL_FROM'].every(hasEnvironmentValue),
  };
  let database = false;
  if (configuration.supabase) {
    try {
      const { error } = await createAdminClient().from('canvas_modules').select('id', { count: 'exact', head: true });
      database = !error;
    } catch {
      database = false;
    }
  }
  const readiness = evaluateReadiness(database, configuration);
  logEvent(readiness.api ? 'info' : 'warning', 'health.check', {
    requestId,
    apiReady: readiness.api,
    productionReady: readiness.production,
    database,
    durationMs: Date.now() - startedAt,
  });
  return Response.json({
    status: readiness.api ? 'ready' : 'degraded',
    phase: 'api',
    database,
    configuration,
    readiness,
    targets: { supabase: OFFICIAL_SUPABASE_PROJECT_NAME },
    versions: { application: '1.0.0', canonical: '1.0.0', measurement: '1.0.0' },
  }, { status: readiness.api ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
