import { describe, expect, it } from 'vitest';
import {
  isOfficialSupabaseUrl,
  OFFICIAL_SUPABASE_PROJECT_NAME,
  OFFICIAL_SUPABASE_PROJECT_REF,
  requireOfficialSupabaseUrl,
} from '../config';

describe('official Supabase project policy', () => {
  const officialUrl = `https://${OFFICIAL_SUPABASE_PROJECT_REF}.supabase.co`;

  it('accepts only the official production project URL', () => {
    expect(isOfficialSupabaseUrl(officialUrl)).toBe(true);
    expect(isOfficialSupabaseUrl('https://bibcvcwldwhfkigqyfzi.supabase.co')).toBe(false);
    expect(isOfficialSupabaseUrl('http://127.0.0.1:54321')).toBe(false);
  });

  it('fails closed when a non-official project is configured', () => {
    expect(() => requireOfficialSupabaseUrl('https://bibcvcwldwhfkigqyfzi.supabase.co'))
      .toThrow(`Supabase configuration must target ${OFFICIAL_SUPABASE_PROJECT_NAME}.`);
  });
});
