import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { renderExecutiveReport, pendingReport, REPORT_VARIANTS, type PaidReportVariant } from '@/lib/reports';
import { deliverReport } from '@/lib/email/report-delivery';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  if (!context.entitlement.canDownloadPdf) return apiError('ENTITLEMENT_REQUIRED', 'PDF reports require CEO Diagnostic, Quarterly Track, or Enterprise access.', 403);
  let report;
  try {
    const body = await parseJson(request) as { assessmentId?: string };
    if (!body.assessmentId) return apiError('ASSESSMENT_REQUIRED', 'assessmentId is required.', 400);
    const assessment = await context.repository.findAssessment(context.identity, body.assessmentId);
    if (!assessment) return apiError('ASSESSMENT_NOT_FOUND', 'Assessment was not found.', 404);
    const variant = context.entitlement.reportVariant as PaidReportVariant;
    const [scenarios, narrative] = await Promise.all([
      context.entitlement.canUseStrategy ? context.repository.listScenarios(context.identity) : Promise.resolve([]),
      context.entitlement.canUseNarrative ? context.repository.listNarrative(context.identity, assessment.assessmentId) : Promise.resolve(assessment.narrative),
    ]);
    const reportRuntime = structuredClone(assessment);
    reportRuntime.strategy = context.entitlement.canUseStrategy
      ? scenarios.filter((scenario) => scenario.assessmentId === assessment.assessmentId).at(-1) ?? assessment.strategy
      : null;
    reportRuntime.narrative = narrative.length ? narrative : assessment.narrative;
    report = pendingReport(reportRuntime, variant);
    report.status = 'generating';
    const buffer = await renderExecutiveReport(report.runtime, variant);
    if (context.repository.storeReportPdf) report.storagePath = await context.repository.storeReportPdf(context.identity, report, new Uint8Array(buffer));
    report.status = 'ready';
    report.generatedAt = new Date().toISOString();
    await context.repository.saveReport(context.identity, report);
    const delivery = context.userEmail && !context.isTestIdentity
      ? await deliverReport({ to: context.userEmail, assessmentId: assessment.assessmentId, pdf: buffer, reportTitle: REPORT_VARIANTS[variant].title, filenameSlug: variant })
      : { delivered: false, status: 'skipped' as const };
    return new Response(new Uint8Array(buffer), {
      headers: {
        'content-disposition': `attachment; filename="theossindex-${variant}-${assessment.assessmentId}.pdf"`,
        'content-type': 'application/pdf',
        'x-theossindex-report-id': report.id,
        'x-theossindex-template-version': report.templateVersion,
        'x-theossindex-email-status': delivery.status,
      },
    });
  } catch (error) {
    if (report) {
      report.status = 'failed';
      report.error = error instanceof Error ? error.message : 'Report generation failed.';
      await context.repository.saveReport(context.identity, report);
    }
    return apiError('REPORT_GENERATION_FAILED', error instanceof Error ? error.message : 'Report generation failed.', 500);
  }
}
