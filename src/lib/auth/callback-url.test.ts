import { afterEach, describe, expect, it, vi } from 'vitest';
import { authCallbackUrl } from './callback-url';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('authCallbackUrl', () => {
  it('uses the canonical application URL for every authentication flow', () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://dualrhythmsystems.com');
    expect(authCallbackUrl('/dashboard')).toBe(
      'https://dualrhythmsystems.com/auth/callback?redirect=%2Fdashboard',
    );
  });

  it('rejects external post-authentication redirects', () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://dualrhythmsystems.com');
    expect(authCallbackUrl('https://attacker.example')).toBe(
      'https://dualrhythmsystems.com/auth/callback?redirect=%2Fdashboard',
    );
  });

  it('fails when the canonical application URL is absent', () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', '');
    expect(() => authCallbackUrl('/dashboard')).toThrow('NEXT_PUBLIC_APP_URL is missing.');
  });
});
