import { Construction, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ComingSoonProps {
  title: string;
  description: string;
  features?: string[];
}

export default function ComingSoon({ title, description, features }: ComingSoonProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="glass-panel max-w-2xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Construction className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-fg">{title}</h1>
        <p className="mt-3 text-sm text-fg-muted">{description}</p>

        {features && features.length > 0 && (
          <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="text-xs text-fg-muted">{feature}</span>
              </div>
            ))}
          </div>
        )}

        <Link href="/dashboard" className="btn-ghost mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
