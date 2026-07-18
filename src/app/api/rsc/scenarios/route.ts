import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { interpretScenario } from '@/lib/agent/interpretation';
import { createScenario } from '@/lib/strategy';
export async function GET(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canUseStrategy) return apiError('ENTITLEMENT_REQUIRED', 'Strategy scenarios require Quarterly Track or Enterprise access.', 403);
  try {
    return Response.json({ scenarios: await context.repository.listScenarios(context.identity) });
  } catch {
    return apiError('SCENARIO_READ_FAILED', 'Strategy scenarios could not be loaded.', 500);
  }
}
export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canUseStrategy) return apiError('ENTITLEMENT_REQUIRED', 'Strategy scenarios require Quarterly Track or Enterprise access.', 403);
  try {
    const body = await parseJson(request) as { assessmentId?: string; name?: string; milestones?: Array<{ horizonMonths: number; targets: unknown }> };
    const assessment = body.assessmentId ? await context.repository.findAssessment(context.identity, body.assessmentId) : null;
    if (!body.assessmentId || !assessment) return apiError('ASSESSMENT_NOT_FOUND', 'Assessment was not found.', 404);
    const scenario = createScenario({ assessmentId: body.assessmentId, name: body.name ?? '', milestones: body.milestones ?? [], createdBy: context.identity.userId });
    await context.repository.appendScenario(context.identity, scenario, interpretScenario({ current: assessment, scenario }));
    return Response.json(scenario, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Scenario is invalid.';
    if (message.includes('DRA_STRATEGY_ENTITLEMENT_REQUIRED')) return apiError('ENTITLEMENT_REQUIRED', 'Strategy scenarios require a Team subscription.', 403);
    if (message.includes('DRA_UNAUTHORIZED_ORGANIZATION')) return apiError('FORBIDDEN', 'The organization is not accessible.', 403);
    if (message.includes('transaction failed')) return apiError('SCENARIO_PERSISTENCE_FAILED', 'The Scenario could not be persisted.', 500);
    return apiError('INVALID_SCENARIO', message, 400);
  }
}
