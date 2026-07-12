import Link from "next/link";
import { Check, X } from "lucide-react";

const tiers = [
  { name: "Free", price: "EUR 0", period: "forever", highlight: false },
  { name: "Professional", price: "$55", period: "/mo", highlight: true },
  { name: "Team", price: "$299", period: "/mo", highlight: false },
  { name: "Enterprise", price: "Custom", period: "", highlight: false },
];

const features = [
  { name: "Assessment", values: [true, true, true, true] },
  { name: "Dashboard", values: ["Basic", true, true, true] },
  { name: "The OSS Index", values: [true, true, true, true] },
  { name: "Radar Chart", values: [false, true, true, true] },
  { name: "PDF Report", values: [false, true, true, true] },
  { name: "History", values: [false, false, true, true] },
  { name: "Benchmark", values: [false, false, true, true] },
  { name: "Narrative Thread", values: [false, true, true, true] },
  { name: "Strategy Curve", values: [false, true, true, true] },
  { name: "Multi-user", values: [false, false, true, true] },
  { name: "API", values: [false, false, true, true] },
  { name: "Certification", values: [false, false, false, true] },
];

export default function PricingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Pricing</h1>
          <p className="mt-3 text-sm text-fg-muted">Transparent pricing for every stage of your organizational stability journey.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier) => (
            <div key={tier.name} className={`glass-card p-6 ${tier.highlight ? "border-primary/30" : ""}`}>
              {tier.highlight && <div className="mb-3 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">Popular</div>}
              <h3 className="text-lg font-bold text-fg">{tier.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-fg">{tier.price}</span>
                <span className="text-xs text-fg-subtle">{tier.period}</span>
              </div>
              <Link href="/register" className="btn-primary mt-6 w-full">Get Started</Link>
            </div>
          ))}
        </div>
        <div className="mt-12">
          <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wider text-fg-subtle">Feature Comparison</h2>
          <div className="glass-panel overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="px-4 py-3 text-left text-xs font-medium text-fg-subtle">Feature</th>
                  {tiers.map((t) => <th key={t.name} className="px-4 py-3 text-center text-xs font-medium text-fg">{t.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {features.map((f) => (
                  <tr key={f.name} className="border-b border-white/[0.04]">
                    <td className="px-4 py-3 text-xs text-fg-muted">{f.name}</td>
                    {f.values.map((v, i) => (
                      <td key={i} className="px-4 py-3 text-center">
                        {v === true ? <Check className="mx-auto h-4 w-4 text-risk-green" /> : v === false ? <X className="mx-auto h-4 w-4 text-fg-subtle opacity-30" /> : <span className="text-xs text-fg-muted">{v}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
