import { PortalButton } from '@/components/billing/BillingAction';

export default function BillingPage() {
  return <div className="glass-panel p-8"><h1 className="text-2xl font-bold">Billing</h1><p className="mt-2 text-sm text-fg-muted">Invoices, payment methods, and Team cancellation are managed securely in Stripe.</p><div className="mt-6"><PortalButton /></div></div>;
}
