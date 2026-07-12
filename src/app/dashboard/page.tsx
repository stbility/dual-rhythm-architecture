import Link from "next/link";
import { ClipboardList, BarChart3, FileText, History, CreditCard, ArrowRight, Activity } from "lucide-react";

const quickActions = [
  { href: "/dashboard/assessment", label: "New Assessment", desc: "Run The OSS Index™ evaluation", icon: ClipboardList },
  { href: "/dashboard/analytics", label: "View Dashboard", desc: "Five-layer visualization", icon: BarChart3 },
  { href: "/dashboard/reports", label: "Reports", desc: "Executive & Board reports", icon: FileText },
  { href: "/dashboard/history", label: "History", desc: "Trend analysis & alerts", icon: History },
];

const variables = [
  { label: "ER", name: "Execution Rhythm" },
  { label: "PR", name: "Pressure Regulation" },
  { label: "RI", name: "Recovery Integrity" },
  { label: "A", name: "Acceleration Intensity" },
];

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-fg">Overview</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Welcome to your Dual-Rhythm Architecture™ dashboard.
        </p>
      </div>

      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
              Current Plan
            </p>
            <p className="mt-1 text-lg font-bold text-fg">Free</p>
            <p className="mt-1 text-xs text-fg-muted">
              Upgrade to unlock Radar Charts, PDF Reports, and Benchmark analysis.
            </p>
          </div>
          <Link href="/dashboard/subscription" className="btn-primary">
            Upgrade
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-fg-subtle">
          Quick Actions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="glass-card group p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-semibold text-fg">{action.label}</p>
                <p className="mt-1 text-xs text-fg-muted">{action.desc}</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Open
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="glass-panel p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Activity className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-fg">
              The OSS Index™ Engine
            </p>
            <p className="text-xs text-fg-muted">
              The canonical calculation engine is ready. Run your first assessment to generate The OSS Index™ score.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {variables.map((v) => (
            <div
              key={v.label}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-center"
            >
              <p className="text-lg font-bold text-primary">{v.label}</p>
              <p className="text-[10px] text-fg-subtle">{v.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
