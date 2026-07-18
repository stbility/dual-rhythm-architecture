import Link from 'next/link';
import { Check } from 'lucide-react';
import { CheckoutButton } from '@/components/billing/BillingAction';

const tiers = [
  { name: 'Free Assessment', price: '$0', period: 'one assessment', features: ['20-indicator assessment', 'Simplified result', 'No PDF or history'], action: 'free' as const },
  { name: 'Professional Report', price: '$55', period: 'one-time', features: ['One complete assessment', 'Full Dashboard', 'PDF and email delivery'], action: 'professional' as const },
  { name: 'Team Subscription', price: '$299', period: '/ month', features: ['Unlimited assessments', 'History and five-layer system', 'Strategy, Narrative, and PDF'], action: 'team' as const },
  { name: 'Enterprise', price: 'Contact Sales', period: '', features: ['Enterprise discovery', 'MVP availability by agreement', 'No SSO, certification, or private deployment in MVP'], action: 'enterprise' as const },
];

export default function PricingPage() {
  return <div className="relative overflow-hidden"><div className="absolute inset-0 bg-primary-glow" /><div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="text-center"><h1 className="text-3xl font-bold text-fg sm:text-4xl">Choose your operating cadence</h1><p className="mt-3 text-sm text-fg-muted">Server-enforced access. Stripe handles payment details securely.</p></div><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tiers.map((tier) => <div key={tier.name} className={`glass-card flex flex-col p-6 ${tier.action === 'professional' ? 'border-primary/30' : ''}`}><h2 className="text-lg font-bold text-fg">{tier.name}</h2><div className="mt-2 flex items-baseline gap-1"><span className="text-3xl font-bold text-fg">{tier.price}</span><span className="text-xs text-fg-subtle">{tier.period}</span></div><ul className="my-6 flex-1 space-y-2">{tier.features.map((feature) => <li key={feature} className="flex gap-2 text-xs text-fg-muted"><Check className="h-4 w-4 shrink-0 text-risk-green" />{feature}</li>)}</ul>{tier.action === 'free' ? <Link href="/register" className="btn-primary w-full">Start free</Link> : tier.action === 'enterprise' ? <a href="mailto:sales@mail.dualrhythmsystems.com" className="btn-ghost w-full">Contact Sales</a> : <CheckoutButton plan={tier.action}>{tier.action === 'professional' ? 'Buy report' : 'Start subscription'}</CheckoutButton>}</div>)}</div></div></div>;
}
