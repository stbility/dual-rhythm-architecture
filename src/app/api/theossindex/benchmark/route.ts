import { apiError } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { NextResponse } from 'next/server';
export async function GET(request: Request) {
  if (!(await getRequestContext(request))) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  return NextResponse.json({ records: [], status: 'success' });
}
