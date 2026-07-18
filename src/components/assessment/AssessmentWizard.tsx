'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { INDICATORS, type RawIndicatorResponses, type RuntimeOutput } from '@/types';
import { useAssessmentStore } from '@/stores/assessment';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
const scale = [1,2,3,4,5] as const;
const dimensions = ['er','pr','ri','a'] as const;
export function AssessmentWizard() {
  const router = useRouter();
  const { draft, setResponse, setResult } = useAssessmentStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completed = Object.keys(draft).length;
  async function submit() {
    if (completed !== 20) return setError('Complete all 20 indicators before submitting.');
    setSubmitting(true); setError(null);
    try {
      const response = await fetch('/api/canvas/assessment', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({responses:draft as RawIndicatorResponses}) });
      const payload = await response.json() as RuntimeOutput | {message?:string};
      if (!response.ok) throw new Error('message' in payload ? payload.message : 'Assessment failed.');
      setResult(payload as RuntimeOutput); router.push('/dashboard/analytics');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Assessment failed. Your draft is preserved.'); }
    finally { setSubmitting(false); }
  }
  return <div className="space-y-6">
    <header className="space-y-2"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Measurement Contract v1.0.0</p><h1 className="text-3xl font-semibold tracking-tight">20-Indicator Assessment</h1><p className="max-w-3xl text-sm text-muted-foreground">Answer every item on a five-level scale. Raw responses are preserved; scoring occurs only in the server Runtime.</p></header>
    <Alert><AlertCircle className="size-4"/><AlertTitle>Evidence discipline</AlertTitle><AlertDescription>Use one consistent 90-day observation window and ground each response in available operating records, such as delivery variance, meeting load, escalation logs, recovery interruptions, and initiative changes. This MVP is an evidence-guided organizational self-assessment; it does not claim independent certification or an industry benchmark.</AlertDescription></Alert>
    <Card><CardContent className="space-y-2 pt-6"><div className="flex justify-between text-sm"><span>{completed} of 20 complete</span><span>{Math.round(completed/20*100)}%</span></div><Progress value={completed/20*100}/></CardContent></Card>
    {dimensions.map((dimension) => <Card key={dimension}><CardHeader><CardTitle>{dimension.toUpperCase()}</CardTitle><CardDescription>{dimension === 'a' ? 'Higher values represent greater acceleration intensity.' : 'Rate the observed organizational condition.'}</CardDescription></CardHeader><CardContent className="space-y-6">
      {INDICATORS.filter((item)=>item.dimension===dimension).map((indicator,index)=><fieldset key={indicator.id} className="space-y-3 border-b border-border pb-5 last:border-0"><Label asChild><legend className="text-sm font-medium">{index+1}. {indicator.label}</legend></Label><div className="grid grid-cols-5 gap-2" aria-label={indicator.label}>{scale.map((value)=><Button key={value} type="button" variant={draft[indicator.id]===value?'default':'outline'} onClick={()=>setResponse(indicator.id,value)} aria-pressed={draft[indicator.id]===value}>{value}</Button>)}</div><div className="flex justify-between text-xs text-muted-foreground"><span>Low</span><span>High</span></div></fieldset>)}
    </CardContent></Card>)}
    {error&&<Alert variant="destructive"><AlertCircle className="size-4"/><AlertTitle>Unable to submit</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    <div className="sticky bottom-4 flex items-center justify-between rounded-xl border bg-background/95 p-4 shadow-lg backdrop-blur"><span className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="size-4"/> Draft saved locally</span><Button size="lg" disabled={submitting||completed!==20} onClick={submit}>{submitting&&<Loader2 className="size-4 animate-spin"/>}Confirm and submit</Button></div>
  </div>;
}
