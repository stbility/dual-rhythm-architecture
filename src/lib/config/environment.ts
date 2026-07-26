export type DeploymentEnvironment = 'development' | 'preview' | 'production' | 'test' | 'unknown';

export function environmentValue(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

export function hasEnvironmentValue(name: string): boolean {
  return environmentValue(name) !== null;
}

export function requireEnvironmentValue(name: string): string {
  const value = environmentValue(name);
  if (!value) throw new Error(`${name} is missing.`);
  return value;
}

export function firstEnvironmentValue(names: readonly string[]): string {
  for (const name of names) {
    const value = environmentValue(name);
    if (value) return value;
  }
  throw new Error(`${names.join(' or ')} is missing.`);
}

export function deploymentEnvironment(): DeploymentEnvironment {
  const value = environmentValue('VERCEL_ENV');
  if (value === 'production' || value === 'preview' || value === 'development') return value;
  if (process.env.NODE_ENV === 'test') return 'test';
  if (process.env.NODE_ENV === 'development') return 'development';
  return 'unknown';
}

function vercelProvidedUrl(): string | null {
  // Vercel injects both hosts automatically (no manual env setup required).
  // Prefer the stable production host over the per-deployment host so Stripe
  // checkout and portal return URLs survive redeploys.
  const host = environmentValue('VERCEL_PROJECT_PRODUCTION_URL') ?? environmentValue('VERCEL_URL');
  return host ? `https://${host}` : null;
}

export function requireApplicationUrl(): string {
  const configured = environmentValue('NEXT_PUBLIC_APP_URL') ?? vercelProvidedUrl();
  if (!configured) throw new Error('NEXT_PUBLIC_APP_URL is missing.');
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new Error('NEXT_PUBLIC_APP_URL must be an absolute URL.');
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1';
  if (url.protocol !== 'https:' && !(deploymentEnvironment() === 'development' && local)) {
    throw new Error('NEXT_PUBLIC_APP_URL must use HTTPS outside local development.');
  }
  return url.toString().replace(/\/$/, '');
}
