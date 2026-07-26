import { safeInternalRedirect } from './redirect';

function resolveBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured;
  // Auth flows run in client components where only NEXT_PUBLIC_* variables are
  // inlined. Falling back to the current origin keeps sign-up, OAuth and
  // password-reset callbacks working on any deployment without manual env setup.
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  throw new Error('NEXT_PUBLIC_APP_URL is missing.');
}

export function authCallbackUrl(redirect: string): string {
  const configured = resolveBaseUrl();

  let callback: URL;
  try {
    callback = new URL('/auth/callback', configured);
  } catch {
    throw new Error('NEXT_PUBLIC_APP_URL must be an absolute URL.');
  }

  callback.searchParams.set('redirect', safeInternalRedirect(redirect));
  return callback.toString();
}
