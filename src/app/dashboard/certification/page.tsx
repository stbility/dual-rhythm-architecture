import { GraduationCap, Check, ExternalLink, Shield, Award, Users } from "lucide-react";
import { PAYMENT_LINKS } from "@/lib/billing/payment-links";

const pillars = [
  {
    icon: Shield,
    title: "Structural Governance Mastery",
    desc: "Deep fluency in the Stability Triad Model™ — ER, PR, RI and the acceleration moderator A — applied to real organizational diagnostics.",
  },
  {
    icon: Award,
    title: "ORG™ Stability Cert™ Credential",
    desc: "A verifiable practitioner credential with LinkedIn badge, signaling certified command of The OSS Index™ methodology.",
  },
  {
    icon: Users,
    title: "Client Delivery Rights",
    desc: "License to run certified OSS Index™ assessments for your own clients under the Dual-Rhythm Architecture™ framework.",
  },
];

const steps = [
  { step: "01", title: "Enroll", desc: "Secure your seat via the certification payment link. Your entitlement activates automatically after payment." },
  { step: "02", title: "Train", desc: "Work through the practitioner curriculum: canonical formula, five-layer runtime, risk-zone governance, and narrative delivery." },
  { step: "03", title: "Assess", desc: "Pass the certification assessment — a full supervised OSS Index™ diagnostic reviewed against the canonical rubric." },
  { step: "04", title: "Certify", desc: "Receive your ORG™ Stability Cert™ credential, badge, and annual client-delivery rights. Renewal is yearly." },
];

export default function CertificationPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">Certification</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Become an ORG™ Stability Certified practitioner — carry The OSS Index™ into your own client work.
          </p>
        </div>
        <a
          href={PAYMENT_LINKS.certification}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Apply for Certification
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <GraduationCap className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-fg">Certification Program</p>
            <p className="mt-0.5 text-xs text-fg-muted">
              $5,000 / year · Training, certification assessment, credential, and client rights included.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {["Training curriculum", "Supervised assessment", "LinkedIn badge", "Annual renewal"].map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-fg-muted">
              <Check className="h-3 w-3 text-risk-green" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-fg-subtle">
          What you earn
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="glass-card p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-semibold text-fg">{pillar.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-fg-subtle">
          Path to certification
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.step} className="glass-card p-5">
              <p className="font-mono text-xs font-bold text-primary">{s.step}</p>
              <p className="mt-2 text-sm font-semibold text-fg">{s.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6">
        <p className="text-sm font-semibold text-fg">Credential governance</p>
        <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
          Credentials are issued against a completed OSS Index™ assessment and recorded under your organization.
          The credential assessment pilot is being opened to enrolled candidates first; certified practitioners keep
          full platform access for training and client work while the credential is active.
        </p>
      </div>
    </div>
  );
}
