'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { DashboardSnapshotResponse } from '@/types';
import { FiveLayerDashboard } from './FiveLayerDashboard';

export function RuntimeDashboardClient() {
  const [dashboard, setDashboard] = useState<DashboardSnapshotResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetch('/api/theossindex/dashboard', { cache: 'no-store' })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.message ?? 'Dashboard could not be loaded.');
        setDashboard(body);
      })
      .catch((reason) => {
        setDashboard(null);
        setError(reason instanceof Error ? reason.message : 'Dashboard could not be loaded.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return <div className="rounded-xl border border-red-400/30 bg-red-400/5 p-8 text-center">
      <h1 className="text-2xl font-semibold">Dashboard unavailable</h1>
      <p className="mt-2 text-sm text-red-200">{error}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" variant="outline" onClick={load}>Retry</Button>
        <Button asChild variant="outline"><Link href="/dashboard/subscription">Review subscription</Link></Button>
        <Button asChild><Link href="/dashboard/assessment">Open assessment</Link></Button>
      </div>
    </div>;
  }
  if (loading || !dashboard) return <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">Restoring the authoritative Runtime snapshot…</div>;
  if (!dashboard.current) return <div className="rounded-xl border p-8 text-center"><h1 className="text-2xl font-semibold">No completed assessment</h1><p className="mt-2 text-muted-foreground">Complete all 20 indicators to generate the synchronized five-layer system.</p><Button asChild className="mt-6"><Link href="/dashboard/assessment">Start assessment</Link></Button></div>;
  return <FiveLayerDashboard dashboard={dashboard} />;
}
