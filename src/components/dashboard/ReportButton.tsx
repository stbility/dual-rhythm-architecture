'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ReportButton({ assessmentId }: { assessmentId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function download() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/theossindex/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ assessmentId }) });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.message ?? 'Report generation failed.');
      }
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `theossindex-${assessmentId}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Report generation failed.');
    } finally {
      setLoading(false);
    }
  }
  return <div><Button type="button" onClick={download} disabled={loading}>{loading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}{loading ? 'Generating report...' : 'Download PDF report'}</Button>{error && <p className="mt-2 text-xs text-destructive">{error}</p>}</div>;
}
