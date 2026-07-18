import type { RiskZone, RuntimeOutput } from '@/types';

export const RISK_ZONE_PRESENTATION: Record<RiskZone, { badge: string; stroke: string; label: string }> = {
  'Structural Advantage': {
    badge: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
    stroke: '#34d399',
    label: 'Green',
  },
  'Controlled Stability': {
    badge: 'border-green-400/40 bg-green-400/10 text-green-300',
    stroke: '#4ade80',
    label: 'Green',
  },
  'Fragile Balance': {
    badge: 'border-yellow-400/40 bg-yellow-400/10 text-yellow-200',
    stroke: '#facc15',
    label: 'Yellow',
  },
  'Destabilization Risk': {
    badge: 'border-orange-400/40 bg-orange-400/10 text-orange-200',
    stroke: '#fb923c',
    label: 'Orange',
  },
  'Structural Instability': {
    badge: 'border-red-400/40 bg-red-400/10 text-red-200',
    stroke: '#f87171',
    label: 'Red',
  },
};

export function buildHistorySeries(history: RuntimeOutput[], current: RuntimeOutput) {
  const records = history.some((record) => record.assessmentId === current.assessmentId)
    ? history
    : [...history, current];

  return records.map((record) => ({
    assessmentId: record.assessmentId,
    createdAt: record.createdAt,
    label: new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' }).format(new Date(record.createdAt)),
    theossindex: record.index.theossindex,
    ri: record.index.ri,
    riskZone: record.index.riskZone,
  }));
}
