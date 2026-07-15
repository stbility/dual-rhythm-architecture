export const OFFICIAL_SUPABASE_PROJECT_REF = 'kfslrpbbglamqnglyarx';
export const OFFICIAL_SUPABASE_PROJECT_NAME = 'dual-rhythm-production';

const OFFICIAL_SUPABASE_HOST = `${OFFICIAL_SUPABASE_PROJECT_REF}.supabase.co`;

export function isOfficialSupabaseUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === OFFICIAL_SUPABASE_HOST;
  } catch {
    return false;
  }
}

export function requireOfficialSupabaseUrl(value: string | null | undefined): string {
  if (!isOfficialSupabaseUrl(value)) {
    throw new Error(`Supabase configuration must target ${OFFICIAL_SUPABASE_PROJECT_NAME}.`);
  }
  return value;
}
