'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Entitlement } from '@/types';

export function EntitlementOverviewCard() {
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/theossindex/dashboard', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Entitlement unavailable');
        const body = await response.json();
        if (active) setEntitlement(body.entitlement);
      })
      .catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, []);

  return <div className="glass-panel p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Server entitlement</p>{entitlement ? <><p className="mt-1 text-lg font-bold capitalize text-fg">{entitlement.tier}</p><p className="mt-1 text-xs text-fg-muted">{entitlement.assessmentsRemaining === null ? 'Assessment allowance is unlimited.' : `${entitlement.assessmentsRemaining} assessment remaining.`} PDF: {entitlement.canDownloadPdf ? 'enabled' : 'not enabled'} · History: {entitlement.canViewHistory ? 'enabled' : 'not enabled'}</p></> : <p className="mt-2 text-sm text-fg-muted">{unavailable ? 'Entitlement could not be restored.' : 'Loading authoritative entitlement…'}</p>}</div><Link href="/dashboard/subscription" className="btn-primary">Review plan<ArrowRight className="h-4 w-4" /></Link></div></div>;
}
