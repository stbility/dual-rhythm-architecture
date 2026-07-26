import { afterEach, describe, expect, it } from 'vitest';
import { deliverReport, resolveReportSender } from './report-delivery';
import { APPROVED_REPORT_FROM } from './verification';

const originalFrom = process.env.REPORT_EMAIL_FROM;
const originalKey = process.env.RESEND_API_KEY;

afterEach(() => {
  if (originalFrom === undefined) delete process.env.REPORT_EMAIL_FROM;
  else process.env.REPORT_EMAIL_FROM = originalFrom;
  if (originalKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalKey;
});

describe('report email delivery configuration', () => {
  it('stops without contacting Resend when the API key is missing', async () => {
    delete process.env.RESEND_API_KEY;
    const result = await deliverReport({ to: 'recipient@example.com', assessmentId: crypto.randomUUID(), pdf: Buffer.from('%PDF-') });
    expect(result).toMatchObject({ delivered: false, status: 'missing-configuration' });
    expect(result.error).toContain('RESEND_API_KEY');
  });

  it('defaults the sender to the approved report identity without any env override', () => {
    delete process.env.REPORT_EMAIL_FROM;
    expect(resolveReportSender()).toBe(APPROVED_REPORT_FROM);
  });

  it('honours an explicit sender override', () => {
    process.env.REPORT_EMAIL_FROM = 'Custom <reports@example.com>';
    expect(resolveReportSender()).toBe('Custom <reports@example.com>');
  });
});
