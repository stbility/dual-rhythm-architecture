import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { MeasurementValidationError } from '@/lib/measurement';
import { executeCanvasRuntime } from '@/lib/runtime';
import type { CanvasAssessmentRequest } from '@/types';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  try {
    const body = await parseJson(request) as CanvasAssessmentRequest;
    const output = await executeCanvasRuntime(body.responses, { identity: context.identity, repository: context.repository });
    return NextResponse.json(output, { status: 201 });
  } catch (error) {
    if (error instanceof MeasurementValidationError) return apiError('MEASUREMENT_VALIDATION_ERROR', error.message, 400, { errors: error.errors });
    if (error instanceof SyntaxError) return apiError('INVALID_JSON', error.message, 400);
    if (error instanceof Error && error.message.includes('DRA_ENTITLEMENT_EXHAUSTED')) return apiError('ENTITLEMENT_EXHAUSTED', 'No assessment entitlement remains.', 403);
    return apiError('RUNTIME_ERROR', 'The assessment could not be completed.', 500);
  }
}
