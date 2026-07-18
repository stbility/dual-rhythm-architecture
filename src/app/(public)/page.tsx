import Link from "next/link";
import { Activity, TrendingUp, Shield, Zap, ArrowRight, BarChart3 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />

      <section className="relative mx-auto max-w-7xl px-4 pt-24 pb-20 sm:px-6 lg:px-8 lg:pt-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
            <span className="flex h-2 w-2 rounded-full bg-risk-green animate-pulse" />
            <span className="text-xs font-medium text-primary">
              Production MVP — TheOSSIndex namespace
            </span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-6xl">
            Dual-Rhythm
            <span className="block bg-gradient-to-r from-primary-300 via-primary-400 to-primary-600 bg-clip-text text-transparent">
              Architecture™
            </span>
          </h1>

          <p className="mt-6 text-lg text-fg-muted sm:text-xl">
            The Structural Leadership Control System for sustainable performance
            in an AI-driven world.
          </p>

          <p className="mt-3 text-sm text-fg-subtle">
            The Stability Triad Model™ — A Structural Leadership Operating
            Paradigm for Direct CEO Use
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary group">
              Start Free Assessment
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/products" className="btn-ghost">
              Explore Products
            </Link>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="glass-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-risk-yellow/10">
              <Zap className="h-6 w-6 text-risk-yellow" />
            </div>
            <h3 className="text-lg font-semibold text-fg">
              The Acceleration Paradox
            </h3>
            <p className="mt-2 text-sm text-fg-muted">
              AI increases output velocity, decision density, and execution
              frequency. But organizations remain biologically constrained,
              cognitively limited, and recovery-dependent.
            </p>
            <p className="mt-3 text-xs font-medium text-risk-yellow">
              When force exceeds absorption, instability emerges.
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-fg">
              The Stability Triad Model™
            </h3>
            <p className="mt-2 text-sm text-fg-muted">
              Organizational stability under acceleration is governed by three
              interdependent forces: Execution Rhythm, Pressure Regulation, and
              Recovery Integrity.
            </p>
            <p className="mt-3 text-xs font-medium text-primary">
              Stability is not the absence of pressure. It is regulated
              oscillation.
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-risk-green/10">
              <TrendingUp className="h-6 w-6 text-risk-green" />
            </div>
            <h3 className="text-lg font-semibold text-fg">
              The OSS Index™
            </h3>
            <p className="mt-2 text-sm text-fg-muted">
              A leading indicator measuring Structural Coherence Under
              Acceleration. Integrates ER × PR × RI, regulated by A. Provides
              risk zones, benchmarking, and early warning mechanisms.
            </p>
            <p className="mt-3 text-xs font-medium text-risk-green">
              The measurement core of Organizational Rhythm Governance™
            </p>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel mx-auto max-w-4xl p-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
              The OSS Index™ Core Equation
            </span>
          </div>
          <div className="font-mono text-2xl font-bold text-fg sm:text-3xl">
            The OSS Index™ ={" "}
            <span className="text-primary">(ER × PR × RI)</span>
            <sup className="text-primary">1/3</sup> /{" "}
            <span className="text-risk-yellow">(1 + A/100)</span>
          </div>
          <p className="mt-4 text-xs text-fg-subtle">
            SSC = Structural Stability Core | ER = Execution Rhythm | PR =
            Pressure Regulation | RI = Recovery Integrity | A = Acceleration
            Intensity
          </p>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-fg sm:text-3xl">
            Ready to measure your structural stability?
          </h2>
          <p className="mt-3 text-sm text-fg-muted">
            Join the platform that quantifies organizational resilience under
            acceleration.
          </p>
          <Link href="/register" className="btn-primary mt-6 group">
            Get Started Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-8 text-center">
          <div className="flex items-center gap-2 text-fg-subtle">
            <Activity className="h-4 w-4" />
            <span className="text-xs">Zenodo DOI: 10.5281/zenodo.19941449</span>
          </div>
          <div className="flex items-center gap-2 text-fg-subtle">
            <Shield className="h-4 w-4" />
            <span className="text-xs">Five-layer organizational stability system</span>
          </div>
          <div className="flex items-center gap-2 text-fg-subtle">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs">Founder: 李宽续（Li Kuanxu）</span>
          </div>
        </div>
      </section>
    </div>
  );
}
