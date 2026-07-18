'use client';

import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { buildStrategyComparison } from '@/lib/strategy';
import { INDICATORS, type RawIndicatorResponses, type RSCScenario, type RuntimeOutput, type ScenarioHorizonMonths } from '@/types';

const horizons: ScenarioHorizonMonths[] = [3, 6, 12, 24];

export function StrategyScenarioPanel({ assessmentId, current, initialScenarios, enabled }: { assessmentId: string; current: RuntimeOutput; initialScenarios: RSCScenario[]; enabled: boolean }) {
  const [name, setName] = useState('Coherent growth scenario');
  const [targets, setTargets] = useState<Record<ScenarioHorizonMonths, RawIndicatorResponses>>(() => Object.fromEntries(horizons.map((horizon) => [horizon, { ...current.measurement.raw }])) as Record<ScenarioHorizonMonths, RawIndicatorResponses>);
  const [scenarios, setScenarios] = useState(initialScenarios);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scenario = scenarios.at(-1) ?? null;
  const curve = buildStrategyComparison({
    currentRaw: current.measurement.raw,
    currentScore: current.index.theossindex,
    currentRiskZone: current.index.riskZone,
    scenario,
  });

  function update(horizon: ScenarioHorizonMonths, indicatorId: keyof RawIndicatorResponses, raw: number) {
    setTargets((state) => ({ ...state, [horizon]: { ...state[horizon], [indicatorId]: raw } }));
  }

  async function save() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/rsc/scenarios', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ assessmentId, name, milestones: horizons.map((horizonMonths) => ({ horizonMonths, targets: targets[horizonMonths] })) }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? 'Scenario could not be saved.');
      setScenarios((items) => [...items, body]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Scenario could not be saved.');
    } finally {
      setLoading(false);
    }
  }

  if (!enabled) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/10 p-5 text-sm text-muted-foreground"><LockKeyhole className="size-5"/><span>Scenario planning requires Team access. This restriction comes from the server entitlement.</span></div>;

  return <div className="space-y-5">
    {scenario && <div className="rounded-xl border border-white/10 bg-black/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{scenario.name}</p><p className="text-xs text-muted-foreground">Explicit Scenario · Contract {scenario.version} · persisted {new Date(scenario.createdAt).toLocaleString()}</p></div><span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">Scenario, not prediction</span></div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs"><span className="flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full bg-red-500"/>Traditional baseline · current-state hold</span><span className="flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full bg-green-500"/>Dual-Rhythm explicit scenario</span></div>
      <div className="mt-3 h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={curve}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.14)"/><XAxis dataKey="horizon" tick={{ fill: '#94a3b8', fontSize: 11 }}/><YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }}/><Tooltip/><Line type="monotone" dataKey="traditionalBaseline" name="Traditional baseline" stroke="#ef4444" strokeWidth={3}/><Line type="monotone" dataKey="dualRhythmScenario" name="Dual-Rhythm scenario" stroke="#22c55e" strokeWidth={3}/></LineChart></ResponsiveContainer></div>
      <div className="grid gap-2 sm:grid-cols-4">{curve.slice(1).map((point) => <div key={point.horizonMonths} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{point.horizonMonths} months</p><div className="mt-1 flex items-baseline gap-3"><span className="text-sm font-semibold text-red-400">{point.traditionalBaseline}</span><span className="text-2xl font-semibold text-green-400">{point.dualRhythmScenario}</span></div><p className="text-xs">{point.scenarioRiskZone}</p><p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">{point.affectedModules.length ? point.affectedModules.map(({ label }) => label).join(' · ') : 'No Canvas module change from current inputs'}</p></div>)}</div>
    </div>}
    <details className="rounded-xl border border-white/10" open={!scenario}>
      <summary className="cursor-pointer p-4 text-sm font-semibold">{scenario ? 'Create a revised explicit Scenario' : 'Define the 3/6/12/24-month Scenario'}</summary>
      <div className="space-y-4 border-t border-white/10 p-4"><div><label className="text-xs font-medium text-muted-foreground" htmlFor="scenario-name">Scenario name</label><input id="scenario-name" value={name} onChange={(event) => setName(event.target.value)} className="input-field mt-1" /></div><div className="overflow-x-auto rounded-lg border"><table className="w-full min-w-[760px] text-xs"><thead><tr className="border-b"><th className="p-3 text-left">Indicator target (1–5)</th>{horizons.map((horizon) => <th key={horizon} className="p-3 text-center">{horizon} months</th>)}</tr></thead><tbody>{INDICATORS.map((indicator) => <tr key={indicator.id} className="border-b last:border-0"><td className="p-3">{indicator.label}</td>{horizons.map((horizon) => <td key={horizon} className="p-2 text-center"><select aria-label={`${indicator.label}, ${horizon} months`} value={targets[horizon][indicator.id]} onChange={(event) => update(horizon, indicator.id, Number(event.target.value))} className="rounded border bg-background px-3 py-2 [color-scheme:dark]">{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select></td>)}</tr>)}</tbody></table></div><Button type="button" onClick={save} disabled={loading || !name.trim()}>{loading ? 'Calculating scenario…' : 'Save explicit scenario'}</Button>{error && <p className="text-xs text-destructive">{error}</p>}</div>
    </details>
  </div>;
}
