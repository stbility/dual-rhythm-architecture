"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  FileText,
  History,
  Download,
  CreditCard,
  GraduationCap,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/assessment", label: "Assessment", icon: ClipboardList },
  { href: "/dashboard/analytics", label: "Dashboard", icon: BarChart3 },
  { href: "/dashboard/reports", label: "Reports", icon: FileText },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/downloads", label: "Downloads", icon: Download },
  { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
  { href: "/dashboard/certification", label: "Certification", icon: GraduationCap },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
    <nav aria-label="Dashboard mobile navigation" className="fixed inset-x-0 top-16 z-40 overflow-x-auto border-b border-white/[0.06] bg-bg/95 px-3 py-2 backdrop-blur-xl md:hidden">
      <div className="flex min-w-max gap-1">{menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        return <Link key={item.href} href={item.href} className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-fg-muted', isActive && 'bg-primary/10 text-primary')}><Icon className="size-4"/><span>{item.label}</span></Link>;
      })}</div>
    </nav>
    <aside className="fixed left-0 top-16 z-40 hidden h-[calc(100vh-4rem)] w-64 border-r border-white/[0.06] bg-bg-surface/50 backdrop-blur-xl md:block">
      <div className="flex h-full flex-col overflow-y-auto px-3 py-6">
        <div className="mb-6 px-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
            Menu
          </p>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "sidebar-link",
                  isActive && "sidebar-link-active"
                )}
              >
                <Icon className="h-[18px] w-[18px] flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl border border-white/[0.06] bg-gradient-to-br from-primary/10 to-transparent p-4">
          <p className="text-xs font-semibold text-primary">
            The OSS Index™
          </p>
          <p className="mt-1 text-xs text-fg-subtle">
            Structural Coherence Under Acceleration
          </p>
          <p className="mt-3 text-xs font-medium text-fg-muted">
            Five-layer Runtime
          </p>
        </div>
      </div>
    </aside>
    </>
  );
}
