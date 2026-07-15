'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { RuntimeOutput } from '@/types';

export function HistoryClient() {
  const [records, setRecords] = useState<RuntimeOutput[]>([]);
  const [message, setMessage] = useState('Loading immutable history...');
  useEffect(() => {
    fetch('/api/theossindex/history').then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? 'History could not be loaded.');
      setRecords(body.records);
      setMessage(body.records.length ? '' : 'No completed assessments yet.');
    }).catch((error) => setMessage(error instanceof Error ? error.message : 'History could not be loaded.'));
  }, []);
  return <div className="space-y-6"><header><h1 className="text-2xl font-bold">History and trends</h1><p className="mt-1 text-sm text-muted-foreground">Team-only, append-only Runtime snapshots.</p></header>{message && <div className="rounded-lg border p-5 text-sm text-muted-foreground">{message}<div><Button asChild variant="outline" className="mt-4"><Link href="/dashboard/subscription">Review access</Link></Button></div></div>}<div className="space-y-3">{records.toReversed().map((record) => <article key={record.assessmentId} className="glass-card grid gap-3 p-5 sm:grid-cols-[1fr_auto]"><div><p className="text-xs text-muted-foreground">{new Date(record.createdAt).toLocaleString()}</p><h2 className="mt-1 font-semibold">{record.index.riskZone}</h2><p className="text-xs text-muted-foreground">Assessment {record.assessmentId}</p></div><div className="text-right"><p className="text-3xl font-semibold">{record.index.theossindex}</p><p className="text-xs text-muted-foreground">The OSS Index™</p></div></article>)}</div></div>;
}
