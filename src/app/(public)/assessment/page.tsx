import Link from "next/link";
import { ClipboardList, ArrowRight, Lock } from "lucide-react";

export default function PublicAssessmentPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <ClipboardList className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Assessment</h1>
          <p className="mt-3 text-sm text-fg-muted">The OSS Index Assessment — 20 indicators across 4 dimensions.</p>
        </div>
        <div className="mt-12 glass-panel p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "ER", name: "Execution Rhythm", count: "5 indicators" },
              { label: "PR", name: "Pressure Regulation", count: "5 indicators" },
              { label: "RI", name: "Recovery Integrity", count: "5 indicators" },
              { label: "A", name: "Acceleration Intensity", count: "5 indicators" },
            ].map((dim) => (
              <div key={dim.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
                <p className="text-3xl font-bold text-primary">{dim.label}</p>
                <p className="mt-1 text-sm font-medium text-fg">{dim.name}</p>
                <p className="mt-1 text-xs text-fg-subtle">{dim.count}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium text-primary">Authentication Required</p>
            </div>
            <p className="mt-1 text-xs text-fg-muted">Sign in or create an account to run the assessment.</p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/register" className="btn-primary group">Start Free Assessment<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            <Link href="/login" className="btn-ghost">Sign In</Link>
          </div>
        </div>
        <div className="mt-8 glass-panel p-6 text-center">
          <p className="font-mono text-lg font-bold text-fg">The OSS Index = (ER x PR x RI)^(1/3) / (1 + A/100)</p>
          <p className="mt-2 text-xs text-fg-subtle">SSC = Structural Stability Core | The canonical formula is immutable.</p>
        </div>
      </div>
    </div>
  );
}
