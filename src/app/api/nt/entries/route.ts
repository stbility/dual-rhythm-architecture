import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import type { NTEntry, NTEntryCategory } from '@/types';
export async function GET(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canUseNarrative) return apiError('ENTITLEMENT_REQUIRED', 'Narrative Thread requires a Team subscription.', 403);
  const assessmentId = new URL(request.url).searchParams.get('assessmentId') ?? undefined;
  return Response.json({ entries: await context.repository.listNarrative(context.identity, assessmentId) });
}
export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canUseNarrative) return apiError('ENTITLEMENT_REQUIRED', 'Narrative Thread requires a Team subscription.', 403);
  try {
    const body = await parseJson(request) as { assessmentId?: string; category?: NTEntryCategory; title?: string; body?: string };
    if (!body.assessmentId || !(await context.repository.findAssessment(context.identity, body.assessmentId))) return apiError('ASSESSMENT_NOT_FOUND', 'Assessment was not found.', 404);
    if (!body.category || !['strategy', 'execution', 'governance'].includes(body.category) || !body.title?.trim() || !body.body?.trim()) return apiError('INVALID_ENTRY', 'Category, title, and body are required.', 400);
    const entry: NTEntry = { id: crypto.randomUUID(), assessmentId: body.assessmentId, category: body.category, title: body.title.trim(), body: body.body.trim(), ruleId: 'manual-entry:v1', templateVersion: '1.0.0', createdAt: new Date().toISOString(), createdBy: context.identity.userId };
    await context.repository.appendNarrative(context.identity, [entry]);
    return Response.json(entry, { status: 201 });
  } catch (error) {
    return apiError('INVALID_ENTRY', error instanceof Error ? error.message : 'Narrative entry is invalid.', 400);
  }
}
