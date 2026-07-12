import Link from "next/link";
import { Check, ArrowRight, Zap, Building2, Rocket, Crown } from "lucide-react";

const products = [
  { name: "Starter", icon: Zap, tagline: "Begin your stability journey", price: "Free", features: ["The OSS Index Assessment", "Basic Dashboard", "The OSS Index Score", "1 user", "Risk Zone classification"] },
  { name: "Professional", icon: Rocket, tagline: "For individual executives", price: "$55/mo", features: ["Everything in Starter", "Four-dimension Radar Chart", "PDF Report generation", "Narrative Thread", "Rhythm Strategy Curve", "Executive Summary"] },
  { name: "Team", icon: Building2, tagline: "For leadership teams", price: "$299/mo", features: ["Everything in Professional", "Historical Trend analysis", "Industry Benchmark", "Multi-user collaboration", "API Access", "Board Dashboard"] },
  { name: "Enterprise", icon: Crown, tagline: "For organizations", price: "Custom", features: ["Everything in Team", "ORG Stability Certification", "Dedicated support", "Custom integrations", "SLA guarantee", "Governance Review"] },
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
                <Link href="/dashboard/subscription" className="btn-primary mt-6 w-full">Subscribe<ArrowRight className="h-4 w-4" /></Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
