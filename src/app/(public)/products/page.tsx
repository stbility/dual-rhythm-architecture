import Link from "next/link";
import { Check, ArrowRight, Zap, Building2, Rocket, Crown } from "lucide-react";

const products = [
  { name: "Free Assessment", icon: Zap, tagline: "Begin your stability journey", price: "$0", features: ["One 20-indicator assessment", "Simplified The OSS Index result", "No PDF", "No history"] },
  { name: "Professional Report", icon: Rocket, tagline: "A complete point-in-time report", price: "$55 once", features: ["One complete assessment", "Full five-layer Dashboard", "Private PDF report", "Email delivery"] },
  { name: "Team Subscription", icon: Building2, tagline: "Continuous rhythm governance", price: "$299/mo", features: ["Unlimited assessments", "History and trends", "Strategy scenarios", "Narrative Thread", "PDF reports"] },
  { name: "Enterprise", icon: Crown, tagline: "Contact Sales", price: "Custom", features: ["Enterprise discovery", "Availability by agreement", "SSO not in MVP", "Certification not in MVP", "Private deployment not in MVP"] },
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
                <Link href="/pricing" className="btn-primary mt-6 w-full">View pricing<ArrowRight className="h-4 w-4" /></Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
