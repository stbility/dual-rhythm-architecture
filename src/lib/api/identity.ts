import type { RuntimeIdentity } from '@/lib/runtime';

const LOCAL_TEST_IDENTITY: RuntimeIdentity = {
  userId: '00000000-0000-4000-8000-000000000001',
  organizationId: '00000000-0000-4000-8000-000000000002',
};

function isLoopbackHost(value: string): boolean {
  const hostname = value.split(':')[0];
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

export function isLocalTestIdentityEnabled(host: string | null): boolean {
  return process.env.DRA_ALLOW_TEST_IDENTITY === 'true' && Boolean(host && isLoopbackHost(host));
}

export function getInjectedTestIdentity(request: Request): RuntimeIdentity | null {
  const requestUrl = new URL(request.url);
  const enabled = process.env.NODE_ENV === 'test' || isLocalTestIdentityEnabled(requestUrl.host);
  if (!enabled) return null;
  const userId = request.headers.get('x-dra-test-user-id');
  const organizationId = request.headers.get('x-dra-test-organization-id');
  if (userId && organizationId) return { userId, organizationId };
  return process.env.NODE_ENV === 'test' ? null : LOCAL_TEST_IDENTITY;
}
