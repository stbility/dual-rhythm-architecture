import { safeInternalRedirect } from './redirect';

export function authCallbackUrl(redirect: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configured) throw new Error('NEXT_PUBLIC_APP_URL is missing.');

  let callback: URL;
  try {
    callback = new URL('/auth/callback', configured);
  } catch {
    throw new Error('NEXT_PUBLIC_APP_URL must be an absolute URL.');
  }

  callback.searchParams.set('redirect', safeInternalRedirect(redirect));
  return callback.toString();
}
