import Link from "next/link";
import { Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-bg-surface/30">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-700">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-fg">
                Dual-Rhythm Architecture™
              </p>
              <p className="text-[11px] text-fg-subtle">
                © 2026 李宽续（Li Kuanxu）. All rights reserved.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/products"
              className="text-xs text-fg-subtle transition-colors hover:text-fg-muted"
            >
              Products
            </Link>
            <Link
              href="/pricing"
              className="text-xs text-fg-subtle transition-colors hover:text-fg-muted"
            >
              Pricing
            </Link>
            <Link
              href="/documentation"
              className="text-xs text-fg-subtle transition-colors hover:text-fg-muted"
            >
              Documentation
            </Link>
            <a
              href="https://theossindex.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-fg-subtle transition-colors hover:text-fg-muted"
            >
              ORCID: 0009-0006-7346-3999
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
