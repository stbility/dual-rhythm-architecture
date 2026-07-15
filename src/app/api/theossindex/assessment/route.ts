import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { executeTheOSSIndexRuntime } from '@/lib/runtime';
import type { CanonicalVariables } from '@/types';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  if (!(await getRequestContext(request))) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  try {
    const body = await parseJson(request) as CanonicalVariables;
    return NextResponse.json(executeTheOSSIndexRuntime(body));
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) return apiError('CANONICAL_VALIDATION_ERROR', error.message, 400);
    if (error instanceof SyntaxError) return apiError('INVALID_JSON', error.message, 400);
    return apiError('ENGINE_ERROR', 'The calculation could not be completed.', 422);
  }
}
