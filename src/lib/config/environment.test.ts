import { afterEach, describe, expect, it } from 'vitest';
import { deploymentEnvironment, environmentValue, requireApplicationUrl, requireEnvironmentValue } from './environment';

const TRACKED = ['NEXT_PUBLIC_APP_URL', 'VERCEL_ENV', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL'] as const;
const originals = new Map<string, string | undefined>(TRACKED.map((name) => [name, process.env[name]]));

function clear(...names: readonly string[]) {
  for (const name of names) delete process.env[name];
}

afterEach(() => {
  for (const [name, value] of originals) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

describe('environment policy', () => {
  it('treats empty and whitespace-only values as missing', () => {
    process.env.DRA_EMPTY_TEST = '   ';
    expect(environmentValue('DRA_EMPTY_TEST')).toBeNull();
    expect(() => requireEnvironmentValue('DRA_EMPTY_TEST')).toThrow('DRA_EMPTY_TEST is missing.');
    delete process.env.DRA_EMPTY_TEST;
  });

  it('never invents a localhost application URL', () => {
    clear('NEXT_PUBLIC_APP_URL', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL');
    expect(() => requireApplicationUrl()).toThrow('NEXT_PUBLIC_APP_URL is missing.');
  });

  it('requires HTTPS for deployed environments', () => {
    process.env.VERCEL_ENV = 'production';
    process.env.NEXT_PUBLIC_APP_URL = 'http://dualrhythmsystems.com';
    expect(deploymentEnvironment()).toBe('production');
    expect(() => requireApplicationUrl()).toThrow('must use HTTPS');
  });

  it('falls back to the Vercel-provided production host when unset', () => {
    clear('NEXT_PUBLIC_APP_URL', 'VERCEL_URL');
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'dual-rhythm-architecture.vercel.app';
    expect(requireApplicationUrl()).toBe('https://dual-rhythm-architecture.vercel.app');
  });

  it('prefers the explicit application URL over Vercel-provided hosts', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'https://dualrhythmsystems.com';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'dual-rhythm-architecture.vercel.app';
    process.env.VERCEL_URL = 'preview-abc123.vercel.app';
    expect(requireApplicationUrl()).toBe('https://dualrhythmsystems.com');
  });
});
