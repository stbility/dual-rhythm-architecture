import { NextResponse } from 'next/server';
import type { ApiError } from '@/types';

export function apiError(code: string, message: string, status: number, details?: Record<string, unknown>) {
  return NextResponse.json<ApiError>({ status: 'error', code, message, timestamp: new Date().toISOString(), details }, { status });
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new SyntaxError('Request body must be valid JSON.');
  }
}
