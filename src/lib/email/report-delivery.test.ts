import { afterEach, describe, expect, it } from 'vitest';
import { deliverReport } from './report-delivery';

const originalFrom = process.env.REPORT_EMAIL_FROM;

afterEach(() => {
  if (originalFrom === undefined) delete process.env.REPORT_EMAIL_FROM;
  else process.env.REPORT_EMAIL_FROM = originalFrom;
});

describe('report email delivery configuration', () => {
  it('stops without contacting Resend when the approved sender variable is missing', async () => {
    delete process.env.REPORT_EMAIL_FROM;
    const result = await deliverReport({ to: 'recipient@example.com', assessmentId: crypto.randomUUID(), pdf: Buffer.from('%PDF-') });
    expect(result).toMatchObject({ delivered: false, status: 'missing-configuration' });
    expect(result.error).toContain('missing');
  });
});
