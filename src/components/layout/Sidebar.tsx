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
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r border-white/[0.06] bg-bg-surface/50 backdrop-blur-xl">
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
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.06]">
              <div className="h-full w-1/3 rounded-full bg-risk-green" />
            </div>
            <span className="text-xs font-medium text-fg-muted">Free</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
