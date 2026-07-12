import { FileText, Book, ExternalLink } from "lucide-react";

const docs = [
  { title: "Canonical Constitution Layer", desc: "The immutable source of truth for the entire DRA ecosystem." },
  { title: "Engine Constitution Layer", desc: "Executable calculation engine — SSC and The OSS Index formula." },
  { title: "Dynamic Runtime Layer", desc: "Runtime orchestration of all canonical engines." },
  { title: "API Contract Layer", desc: "Official communication interface — /api/theossindex/*." },
  { title: "Data Contract Layer", desc: "How canonical information is stored, versioned, and audited." },
  { title: "Agent Governance Layer", desc: "AI execution governance — agents execute, they do not define." },
  { title: "UI Visualization Layer", desc: "Five-layer visualization specification." },
  { title: "Deployment Layer", desc: "Production deployment standard." },
];

export default function DocumentationPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-glow" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Book className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Documentation</h1>
          <p className="mt-3 text-sm text-fg-muted">The 8-layer canonical specification of the Dual-Rhythm Architecture ecosystem.</p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {docs.map((doc, i) => (
            <div key={i} className="glass-card group p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-medium text-fg-subtle">Layer {i + 1}</span>
                  <h3 className="mt-0.5 text-sm font-semibold text-fg">{doc.title}</h3>
                  <p className="mt-1 text-xs text-fg-muted">{doc.desc}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
