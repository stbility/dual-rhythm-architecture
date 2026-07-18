'use client';

import { Activity, BookOpen, Gauge, GitBranch, LockKeyhole, Target } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { INDICATORS, type DashboardSnapshotResponse, type IndicatorId } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ReportButton } from './ReportButton';
import { StrategyScenarioPanel } from './StrategyScenarioPanel';
import { NarrativeComposer } from './NarrativeComposer';
import { buildHistorySeries, RISK_ZONE_PRESENTATION } from './dashboard-visuals';

const indicatorById = new Map(INDICATORS.map((indicator) => [indicator.id, indicator]));

export function FiveLayerDashboard({ dashboard }: { dashboard: DashboardSnapshotResponse }) {
  const output = dashboard.current;
  if (!output) return null;
  const risk = RISK_ZONE_PRESENTATION[output.index.riskZone];
  const radar = [
    { variable: 'ER', value: output.index.er },
    { variable: 'PR', value: output.index.pr },
    { variable: 'RI', value: output.index.ri },
    { variable: 'A', value: output.index.a },
  ];
  const history = buildHistorySeries(dashboard.history, output);

  return <div className="space-y-8">
    <header className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Live control system</p>
        <h1 className="mt-1 text-2xl font-bold">Five-layer organizational stability view</h1>
        <p className="mt-1 text-xs text-muted-foreground">Snapshot {output.assessmentId} · {new Date(output.createdAt).toLocaleString()}</p>
      </div>
      <div className="rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-sm">
        <span className="text-muted-foreground">Server entitlement</span>
        <p className="font-semibold capitalize">{dashboard.entitlement.tier} · {dashboard.entitlement.status}</p>
      </div>
    </header>

    <Layer number={1} icon={Activity} title="The Stability Triad Model™" description="Physics explains why the system is designed this way. It is the authority layer and does not calculate an organization.">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">Physics principle</p>
          <p className="mt-3 font-mono text-lg sm:text-xl">Instability Risk ∝ Acceleration / Recovery Integrity</p>
          <p className="mt-3 text-sm text-muted-foreground">Acceleration amplifies exposure. Recovery Integrity is the core stability variable. ER, PR and RI jointly describe structural stability.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ['ER', 'Execution Rhythm'], ['PR', 'Pressure Regulation'],
            ['RI', 'Recovery Integrity'], ['A', 'Acceleration Intensity'],
          ].map(([key, label]) => <div key={key} className="rounded-lg border p-4"><p className="text-xl font-bold text-primary">{key}</p><p className="text-xs text-muted-foreground">{label}</p></div>)}
        </div>
      </div>
    </Layer>

    <Layer number={2} icon={GitBranch} title="Dual-Rhythm Architecture™ Canvas™" description="Nine rhythm modules map all 20 measurement indicators. Mapping creates structure; it never scores a second time.">
      <div className="mb-4 rounded-xl border border-orange-300/20 bg-orange-300/5 p-4"><p className="font-medium">It is not a productivity tool. It is a system for designing organizational rhythm.</p><p className="mt-1 text-xs text-muted-foreground">Definitions and observable signals provide evidence prompts only. They do not create module scores, change the 20 responses, or recalculate The OSS Index™.</p></div>
      <div className="mb-4 flex flex-wrap gap-2 text-xs"><Badge variant="outline">9 Rhythm Modules</Badge><Badge variant="outline">20 Canonical Indicators</Badge><Badge variant="outline">Mapping Contract {output.canvas.canvasVersion}</Badge><Badge variant="outline">Guidance {output.canvas.guidanceVersion}</Badge></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {output.canvas.modules.map((module) => <article key={module.id} className="rounded-xl border border-white/10 bg-black/10 p-4">
          <div className="flex items-start justify-between gap-3"><p className="font-medium">{module.label}</p><span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">{module.indicatorIds.length}</span></div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{module.definition}</p>
          <div className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-primary">Observable signals</p><ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">{module.observableSignals.map((signal) => <li key={signal}>{signal}</li>)}</ul></div>
          <ul className="mt-3 space-y-2">{module.indicatorIds.map((indicatorId) => {
            const indicator = indicatorById.get(indicatorId as IndicatorId);
            return <li key={indicatorId} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
              <p className="text-xs leading-snug">{indicator?.label ?? indicatorId}</p>
              <div className="mt-1 flex gap-3 text-[10px] text-muted-foreground"><span>Raw {output.measurement.raw[indicatorId]}</span><span>Normalized {output.measurement.normalized[indicatorId]}</span><span className="uppercase">{indicator?.dimension}</span></div>
            </li>;
          })}</ul>
        </article>)}
      </div>
    </Layer>

    <Layer number={3} icon={Gauge} title="The OSS Index™" description="The unique canonical calculation, four variables, governance state and trends from the same immutable Runtime snapshot.">
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-5">
          <div className="flex flex-col items-center rounded-xl border border-white/10 bg-black/10 p-6 text-center">
            <div className="relative flex size-44 items-center justify-center rounded-full" style={{ background: `conic-gradient(${risk.stroke} ${output.index.theossindex * 3.6}deg, rgba(148,163,184,.12) 0deg)` }}>
              <div className="flex size-36 flex-col items-center justify-center rounded-full bg-background"><span className="text-6xl font-semibold tabular-nums">{output.index.theossindex}</span><span className="text-xs text-muted-foreground">of 100</span></div>
            </div>
            <Badge variant="outline" className={cn('mt-5', risk.badge)}>{output.index.riskZone}</Badge>
            <p className="mt-2 text-xs text-muted-foreground">Governance color: {risk.label}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">{[
            ['ER', output.index.er, 'Execution Rhythm'], ['PR', output.index.pr, 'Pressure Regulation'],
            ['RI', output.index.ri, 'Recovery Integrity'], ['A', output.index.a, 'Acceleration Intensity'],
          ].map(([key, value, label]) => <div key={key as string} className="rounded-lg border p-3"><div className="flex items-baseline justify-between"><span className="font-semibold text-primary">{key}</span><span className="text-2xl font-semibold tabular-nums">{value}</span></div><p className="text-[10px] text-muted-foreground">{label}</p></div>)}</div>
          <p className="text-xs text-muted-foreground">Audit value {output.index.theossindexAudit.toPrecision(12)} · SSC {output.index.ssc.toFixed(2)}</p>
          {output.index.alerts.map((alert) => <div key={alert.type} className={cn('rounded-lg border p-3 text-sm', alert.level === 'red' ? 'border-red-400/40 bg-red-400/5 text-red-100' : 'border-yellow-400/40 bg-yellow-400/5 text-yellow-100')}>{alert.message}</div>)}
          {dashboard.entitlement.canDownloadPdf ? <ReportButton assessmentId={output.assessmentId} /> : <div className="flex items-center gap-2 rounded-lg border p-3 text-xs text-muted-foreground"><LockKeyhole className="size-4" /> PDF requires CEO Diagnostic, Quarterly Track, or Enterprise access.</div>}
        </div>
        <div className="space-y-5">
          <ChartCard title="Canonical variable radar" subtitle="ER, PR, RI and A from Runtime Output"><ResponsiveContainer width="100%" height="100%"><RadarChart data={radar}><PolarGrid stroke="rgba(148,163,184,.22)"/><PolarAngleAxis dataKey="variable" tick={{ fill: '#cbd5e1' }}/><Radar dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.24}/></RadarChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Three-year The OSS Index™ trend" subtitle={`${history.length} immutable assessment snapshot${history.length === 1 ? '' : 's'}`}><ResponsiveContainer width="100%" height="100%"><LineChart data={history}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.14)"/><XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }}/><YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }}/><Tooltip/><Line type="monotone" dataKey="theossindex" name="The OSS Index™" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }}/></LineChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Recovery Integrity trend" subtitle="RI is displayed independently from the index"><ResponsiveContainer width="100%" height="100%"><LineChart data={history}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.14)"/><XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }}/><YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }}/><Tooltip/><Line type="monotone" dataKey="ri" name="Recovery Integrity" stroke="#a78bfa" strokeWidth={3} dot={{ r: 4 }}/></LineChart></ResponsiveContainer></ChartCard>
        </div>
      </div>
    </Layer>

    <Layer number={4} icon={Target} title="Rhythm Strategy Curve™" description="One explicit 3/6/12/24-month Scenario. It uses the same Measurement Contract and TheOSSIndex engine; it is not a prediction.">
      <StrategyScenarioPanel assessmentId={output.assessmentId} current={output} initialScenarios={dashboard.scenarios} enabled={dashboard.entitlement.canUseStrategy} />
    </Layer>

    <Layer number={5} icon={BookOpen} title="Narrative Thread™" description="Versioned strategy, execution and governance entries form the persistent, auditable operating timeline.">
      <NarrativeComposer assessmentId={output.assessmentId} initialEntries={dashboard.narrative} enabled={dashboard.entitlement.canUseNarrative} />
    </Layer>
  </div>;
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <div className="rounded-xl border border-white/10 bg-black/10 p-4"><p className="text-sm font-semibold">{title}</p><p className="text-[11px] text-muted-foreground">{subtitle}</p><div className="mt-3 h-56">{children}</div></div>;
}

function Layer({ number, icon: Icon, title, description, children }: { number: number; icon: typeof Activity; title: string; description: string; children: React.ReactNode }) {
  return <Card id={`layer-${number}`}><CardHeader><div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5"/></div><div><p className="text-xs text-muted-foreground">Layer {number}</p><CardTitle>{title}</CardTitle></div></div><CardDescription>{description}</CardDescription></CardHeader><CardContent>{children}</CardContent></Card>;
}
