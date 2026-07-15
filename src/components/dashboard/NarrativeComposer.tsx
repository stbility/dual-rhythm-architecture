'use client';

import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { NTEntry, NTEntryCategory } from '@/types';

export function NarrativeComposer({ assessmentId, initialEntries, enabled }: { assessmentId: string; initialEntries: NTEntry[]; enabled: boolean }) {
  const [category, setCategory] = useState<NTEntryCategory>('execution');
  const [title, setTitle] = useState('Monthly operating review');
  const [body, setBody] = useState('');
  const [entries, setEntries] = useState(initialEntries);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function append() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/nt/entries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ assessmentId, category, title, body }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? 'Entry could not be appended.');
      setEntries((items) => [...items, payload]);
      setBody('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Entry could not be appended.');
    } finally {
      setLoading(false);
    }
  }

  return <div className="space-y-5">
    {entries.length ? <ol className="relative space-y-4 border-l border-white/15 pl-6">{entries.map((entry) => <li key={entry.id} className="relative rounded-xl border border-white/10 bg-black/10 p-4 before:absolute before:-left-[1.83rem] before:top-5 before:size-3 before:rounded-full before:border-2 before:border-background before:bg-primary"><div className="flex flex-wrap items-center justify-between gap-2"><Badge variant="outline" className="capitalize">{entry.category}</Badge><time className="text-[10px] text-muted-foreground">{new Date(entry.createdAt).toLocaleString()}</time></div><p className="mt-2 font-medium">{entry.title}</p><p className="mt-1 text-sm text-muted-foreground">{entry.body}</p><p className="mt-2 text-[10px] text-muted-foreground">Rule {entry.ruleId} · Template {entry.templateVersion}</p></li>)}</ol> : <p className="rounded-lg border p-4 text-sm text-muted-foreground">No rule or manual timeline entry has been persisted for this assessment.</p>}
    {enabled ? <div className="space-y-3 border-t pt-5"><p className="text-sm font-medium">Append an auditable log entry</p><div className="grid gap-3 sm:grid-cols-[160px_1fr]"><select aria-label="Log entry category" value={category} onChange={(event) => setCategory(event.target.value as NTEntryCategory)} className="input-field [color-scheme:dark]"><option className="bg-bg-surface text-fg" value="strategy">Strategy</option><option className="bg-bg-surface text-fg" value="execution">Execution</option><option className="bg-bg-surface text-fg" value="governance">Governance</option></select><input value={title} onChange={(event) => setTitle(event.target.value)} className="input-field" placeholder="Entry title" /></div><textarea value={body} onChange={(event) => setBody(event.target.value)} className="input-field min-h-24" placeholder="Record the decision, action, or governance rationale." /><Button type="button" variant="outline" onClick={append} disabled={loading || !title.trim() || !body.trim()}>{loading ? 'Appending…' : 'Append entry'}</Button>{error && <p className="text-xs text-destructive">{error}</p>}</div> : <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/10 p-4 text-sm text-muted-foreground"><LockKeyhole className="size-5"/><span>Continuing Narrative entries require Team access. Existing rule interpretation remains visible.</span></div>}
  </div>;
}
