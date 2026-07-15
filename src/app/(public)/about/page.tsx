import { Activity, Shield, TrendingUp, Award, Globe } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">About</h1>
          <p className="mt-3 text-sm text-fg-muted">Dual-Rhythm Architecture — The Structural Leadership Control System</p>
        </div>
        <div className="mt-12 glass-panel p-8">
          <h2 className="text-lg font-bold text-fg">System Positioning</h2>
          <p className="mt-2 text-sm text-fg-muted">The Stability Triad Model for Sustainable Performance in an AI-Driven World. A Structural Leadership Operating Paradigm for Direct CEO Use.</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="glass-card p-6">
            <Shield className="h-8 w-8 text-primary" />
            <h3 className="mt-3 text-sm font-semibold text-fg">The Primary Law</h3>
            <p className="mt-1 text-xs text-fg-muted">Organizational stability under acceleration is governed by three interdependent forces.</p>
          </div>
          <div className="glass-card p-6">
            <TrendingUp className="h-8 w-8 text-risk-green" />
            <h3 className="mt-3 text-sm font-semibold text-fg">The OSS Index</h3>
            <p className="mt-1 text-xs text-fg-muted">A leading indicator measuring Structural Coherence Under Acceleration.</p>
          </div>
          <div className="glass-card p-6">
            <Award className="h-8 w-8 text-risk-yellow" />
            <h3 className="mt-3 text-sm font-semibold text-fg">Future certification pathway</h3>
            <p className="mt-1 text-xs text-fg-muted">Certification is part of the broader architecture and is explicitly outside this production MVP.</p>
          </div>
          <div className="glass-card p-6">
            <Globe className="h-8 w-8 text-primary" />
            <h3 className="mt-3 text-sm font-semibold text-fg">Ten-Year Defensibility</h3>
            <p className="mt-1 text-xs text-fg-muted">Built on acceleration structure, not AI fashion. Scales to national and city levels.</p>
          </div>
        </div>
        <div className="mt-8 glass-panel p-6 text-center">
          <div className="flex items-center justify-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-fg">Founder</span>
          </div>
          <p className="mt-2 text-lg font-bold text-fg">李宽续 (Li Kuanxu)</p>
          <p className="mt-1 text-xs text-fg-subtle">ORCID: 0009-0006-7346-3999</p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-fg-subtle">
            <span>DOI: 10.5281/zenodo.19941449</span>
            <span>DOI: 10.5281/zenodo.19994305</span>
            <span>DOI: 10.5281/zenodo.20025692</span>
            <span>DOI: 10.5281/zenodo.20078153</span>
          </div>
        </div>
      </div>
    </div>
  );
}
