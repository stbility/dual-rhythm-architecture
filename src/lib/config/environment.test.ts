import { afterEach, describe, expect, it } from 'vitest';
import { deploymentEnvironment, environmentValue, requireApplicationUrl, requireEnvironmentValue } from './environment';

const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const originalVercelEnv = process.env.VERCEL_ENV;

afterEach(() => {
  if (originalAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = originalVercelEnv;
});

describe('environment policy', () => {
  it('treats empty and whitespace-only values as missing', () => {
    process.env.DRA_EMPTY_TEST = '   ';
    expect(environmentValue('DRA_EMPTY_TEST')).toBeNull();
    expect(() => requireEnvironmentValue('DRA_EMPTY_TEST')).toThrow('DRA_EMPTY_TEST is missing.');
    delete process.env.DRA_EMPTY_TEST;
  });

  it('never invents a localhost application URL', () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    expect(() => requireApplicationUrl()).toThrow('NEXT_PUBLIC_APP_URL is missing.');
  });

  it('requires HTTPS for deployed environments', () => {
    process.env.VERCEL_ENV = 'production';
    process.env.NEXT_PUBLIC_APP_URL = 'http://dualrhythmsystems.com';
    expect(deploymentEnvironment()).toBe('production');
    expect(() => requireApplicationUrl()).toThrow('must use HTTPS');
  });
});
