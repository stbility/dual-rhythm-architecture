import { Resend } from 'resend';
import { APPROVED_REPORT_FROM } from './verification';

type DeliveryStatus = 'delivered' | 'missing-configuration' | 'failed';

/** Sender defaults to the approved report identity on the verified domain; REPORT_EMAIL_FROM is an optional override. */
export function resolveReportSender(): string {
  return process.env.REPORT_EMAIL_FROM?.trim() || APPROVED_REPORT_FROM;
}

export async function deliverReport(input: { to: string; assessmentId: string; pdf: Buffer; reportTitle?: string; filenameSlug?: string }): Promise<{ delivered: boolean; status: DeliveryStatus; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { delivered: false, status: 'missing-configuration', error: 'RESEND_API_KEY is missing.' };
  const from = resolveReportSender();
  try {
    const { error } = await new Resend(key).emails.send(
      {
        from,
        to: input.to,
        subject: `Your The OSS Index™ ${input.reportTitle ?? 'Executive Report'}`,
        html: `<p>Your The OSS Index™ ${input.reportTitle ?? 'report'} is complete.</p><p>Assessment ID: <strong>${input.assessmentId}</strong></p><p>The attached PDF was generated from the same immutable Runtime snapshot shown in your Dashboard.</p>`,
        attachments: [{ filename: `theossindex-${input.filenameSlug ?? 'report'}-${input.assessmentId}.pdf`, content: input.pdf }],
      },
      { headers: { 'Idempotency-Key': `theossindex-report-${input.assessmentId}` } },
    );
    return error ? { delivered: false, status: 'failed', error: error.message } : { delivered: true, status: 'delivered' };
  } catch (error) {
    return { delivered: false, status: 'failed', error: error instanceof Error ? error.message : 'Email delivery failed.' };
  }
}
