import Link from "next/link";
import { Check, Zap, Building2, Rocket, Crown } from "lucide-react";
import { CheckoutButton } from "@/components/billing/BillingAction";

const products = [
  { name: "Quick Score", icon: Zap, tagline: "Measure the current structural signal", price: "$0", features: ["One 20-indicator assessment", "Simplified The OSS Index result", "Risk zone", "No PDF or history"], action: "free" as const },
  { name: "CEO Diagnostic", icon: Rocket, tagline: "A board-ready point-in-time diagnostic", price: "$299 once", features: ["One complete assessment", "Four-dimension diagnosis", "Private PDF report", "Email delivery"], action: "professional" as const },
  { name: "Quarterly Track", icon: Building2, tagline: "Monitor structural movement over time", price: "$699 / 3 months", features: ["Unlimited assessments while active", "History and trends", "Yellow/Red alerts", "PDF reports"], action: "team" as const },
  { name: "Enterprise Platform", icon: Crown, tagline: "Contact Sales", price: "$2,500/mo after agreement", features: ["Sales-led activation", "Agreement-defined scope", "No public self-service checkout", "Historical records preserved"], action: "enterprise" as const },
];

export default function ProductsPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Products</h1>
          <p className="mt-3 text-sm text-fg-muted">Choose the Dual-Rhythm Architecture product tier that fits your organization.</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {products.map((product) => {
            const Icon = product.icon;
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
                  {product.action === "free" ? (
                    <Link href="/register" className="btn-primary w-full">Start Quick Score</Link>
                  ) : product.action === "enterprise" ? (
                    <a href="mailto:sales@mail.dualrhythmsystems.com" className="btn-ghost w-full">Contact Sales</a>
                  ) : (
                    <CheckoutButton plan={product.action}>
                      {product.action === "professional" ? "Buy CEO Diagnostic" : "Start Quarterly Track"}
                    </CheckoutButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
