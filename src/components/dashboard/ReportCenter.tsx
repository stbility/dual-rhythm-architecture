'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { DashboardSnapshotResponse } from '@/types';
import { ReportButton } from './ReportButton';

export function ReportCenter() {
  const [dashboard, setDashboard] = useState<DashboardSnapshotResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    fetch('/api/theossindex/dashboard', { cache: 'no-store' }).then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? 'Reports could not be loaded.');
      if (active) setDashboard(body);
    }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Reports could not be loaded.'); });
    return () => { active = false; };
  }, []);
  if (error) return <div className="rounded-lg border p-6 text-sm text-destructive">{error}</div>;
  if (!dashboard) return <div className="rounded-lg border p-6 text-sm text-muted-foreground">Restoring report access…</div>;
  if (!dashboard.current) return <div className="rounded-lg border p-6"><p className="text-sm text-muted-foreground">Complete an assessment to generate its versioned five-layer PDF report.</p><Button asChild className="mt-4"><Link href="/dashboard/assessment">Start assessment</Link></Button></div>;
  if (!dashboard.entitlement.canDownloadPdf) return <div className="rounded-lg border p-6"><p className="font-medium">PDF is not enabled for the {dashboard.entitlement.tier} entitlement.</p><Button asChild className="mt-4"><Link href="/dashboard/subscription">Review plan</Link></Button></div>;
  return <div className="glass-card p-6"><p className="text-xs text-muted-foreground">Assessment {dashboard.current.assessmentId}</p><h2 className="mt-2 text-xl font-semibold">Five-layer executive report</h2><p className="my-4 text-sm text-muted-foreground">Generated from the same persisted Runtime snapshot, Scenario and Narrative shown in the Dashboard. Runtime validation checks PDF header, EOF marker, page count and required rendered text before storage or delivery.</p><ReportButton assessmentId={dashboard.current.assessmentId} /></div>;
}
