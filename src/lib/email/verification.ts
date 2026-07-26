import { Resend } from 'resend';
import { environmentValue, requireEnvironmentValue } from '@/lib/config/environment';

export const APPROVED_REPORT_DOMAIN = 'mail.dualrhythmsystems.com';
export const APPROVED_REPORT_FROM = 'Dual-Rhythm Architecture™ <no-reply@mail.dualrhythmsystems.com>';

export interface ResendBindingStatus {
  ready: boolean;
  configured: boolean;
  senderMatches: boolean;
  domainVerified: boolean;
}

export async function verifyResendBinding(): Promise<ResendBindingStatus> {
  const key = requireEnvironmentValue('RESEND_API_KEY');
  const sender = environmentValue('REPORT_EMAIL_FROM') ?? APPROVED_REPORT_FROM;
  const senderMatches = sender === APPROVED_REPORT_FROM;
  const { data, error } = await new Resend(key).domains.list();
  if (error) return { ready: false, configured: true, senderMatches, domainVerified: false };
  const domain = data?.data.find(({ name }) => name === APPROVED_REPORT_DOMAIN);
  const domainVerified = domain?.status === 'verified' && domain.capabilities.sending === 'enabled';
  return { ready: senderMatches && domainVerified, configured: true, senderMatches, domainVerified };
}
