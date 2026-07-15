import { getRequestContext } from '@/lib/api/context';
import { apiError } from '@/lib/api/http';
import type { DashboardSnapshotResponse } from '@/types';
import { NextResponse } from 'next/server';

const THREE_YEARS_MS = 3 * 365 * 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);

  try {
    const records = await context.repository.listHistory(context.identity);
    const current = records.at(-1) ?? null;
    const cutoff = Date.now() - THREE_YEARS_MS;
    const history = context.entitlement.canViewHistory
      ? records.filter((record) => Date.parse(record.createdAt) >= cutoff)
      : [];

    const [allScenarios, persistedNarrative] = await Promise.all([
      context.entitlement.canUseStrategy
        ? context.repository.listScenarios(context.identity)
        : Promise.resolve([]),
      current && context.entitlement.canUseNarrative
        ? context.repository.listNarrative(context.identity, current.assessmentId)
        : Promise.resolve(current?.narrative ?? []),
    ]);

    const response: DashboardSnapshotResponse = {
      current,
      history,
      scenarios: current
        ? allScenarios.filter((scenario) => scenario.assessmentId === current.assessmentId)
        : [],
      narrative: persistedNarrative,
      entitlement: context.entitlement,
    };

    return NextResponse.json(response);
  } catch {
    return apiError('DASHBOARD_READ_FAILED', 'The dashboard snapshot could not be loaded.', 500);
  }
}
