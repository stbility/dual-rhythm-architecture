import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

const plans = [
  { name: "Free", price: "EUR 0", period: "forever", features: ["Assessment", "Basic Dashboard", "The OSS Index score", "1 user"], cta: "Current Plan", current: true },
  { name: "Professional", price: "$55", period: "/mo", features: ["Everything in Free", "Radar Chart", "PDF Report", "Narrative Thread", "Strategy Curve"], cta: "Upgrade", current: false },
  { name: "Team", price: "$299", period: "/mo", features: ["Everything in Pro", "History & Trends", "Benchmark", "Multi-user", "API Access"], cta: "Upgrade", current: false },
  { name: "Enterprise", price: "Custom", period: "", features: ["Everything in Team", "ORG Certification", "Dedicated support", "Custom integrations", "SLA"], cta: "Contact Sales", current: false },
];

export default function SubscriptionPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-fg">Subscription</h1>
        <p className="mt-1 text-sm text-fg-muted">Choose the plan that fits your organization.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <div key={plan.name} className={`glass-card p-6 ${plan.name === "Professional" ? "border-primary/30" : ""}`}>
            {plan.name === "Professional" && (
              <div className="mb-3 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">Popular</div>
            )}
            <h3 className="text-lg font-bold text-fg">{plan.name}</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-fg">{plan.price}</span>
              <span className="text-xs text-fg-subtle">{plan.period}</span>
            </div>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-fg-muted">
                  <Check className="h-3.5 w-3.5 flex-shrink-0 text-risk-green" />
                  {f}
                </li>
              ))}
            </ul>
            <button disabled={plan.current} className={`mt-6 w-full rounded-lg px-4 py-2 text-sm font-semibold transition-all ${plan.current ? "cursor-default border border-white/[0.06] bg-white/[0.02] text-fg-subtle" : "bg-primary text-white hover:bg-primary-600 hover:shadow-glow"}`} style={{ cursor: plan.current ? "default" : "pointer" }}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
