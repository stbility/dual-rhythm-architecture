import { apiError } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canViewHistory) return apiError('ENTITLEMENT_REQUIRED', 'History requires Quarterly Track or Enterprise access.', 403);
  try {
    return NextResponse.json({ records: await context.repository.listHistory(context.identity) });
  } catch {
    return apiError('HISTORY_READ_FAILED', 'Assessment history could not be loaded.', 500);
  }
}
