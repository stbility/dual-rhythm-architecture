import { Check, Zap, Building2, Rocket, Crown, BadgeCheck, GraduationCap } from "lucide-react";
import { PAYMENT_LINKS, PRODUCT_CATALOG } from "@/lib/billing/payment-links";

const icons = { quickScore: Zap, ceoDiagnostic: Rocket, quarterlyTrack: Building2, enterprise: Crown, consultant: BadgeCheck, certification: GraduationCap } as const;

export default function ProductsPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Products</h1>
          <p className="mt-3 text-sm text-fg-muted">Choose the Dual-Rhythm Architecture product tier that fits your organization.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_CATALOG.map((product) => {
            const Icon = icons[product.id];
            const paymentLink = PAYMENT_LINKS[product.id];
            return (
              <div key={product.name} className="glass-card p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-fg">{product.name}</h3>
                <p className="mt-1 text-xs text-fg-subtle">{product.tagline}</p>
                <p className="mt-3 text-2xl font-bold text-fg">{product.price}</p>
                <ul className="mt-4 space-y-2">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-fg-muted">
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-risk-green" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  {paymentLink ? (
                    <a href={paymentLink} target="_blank" rel="noopener noreferrer" className="btn-primary block w-full text-center">
                      {product.cta}
                    </a>
                  ) : (
                    <button type="button" disabled className="btn-ghost w-full cursor-not-allowed opacity-60">
                      Payment link coming soon
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-[11px] text-fg-subtle">
                  {product.tier === 'free' ? 'Free score, no card required.' : 'Secure checkout via Stripe. Entitlement activates automatically after payment.'}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-10 text-center text-xs text-fg-subtle">
          Already paid? Sign in with the same email used at checkout, then open{' '}
          <a href="/dashboard/subscription" className="underline">Subscription</a> — your entitlement is restored automatically.
        </p>
      </div>
    </div>
  );
}
