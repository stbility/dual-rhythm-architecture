// ============================================================
// [Governance Layer] — Trend analysis
// Decision rules, NOT calculation.
// Inherited from: skills/dra-canonical/SKILL.md Section VIII
// ============================================================

import type { HistoryRecord, TrendResult, Alert } from '@/types';
import { TREND_THRESHOLDS } from '@/types';

/**
 * Trend Engine:
 * Tracks delta The OSS Index / delta Time.
 * > 8%  -> Yellow Alert
 * > 15% -> Red Alert
 */
export function analyzeTrend(
  currentScore: number,
  previousScore: number,
  period: string
): TrendResult {
  if (previousScore === 0) {
    return {
      delta: 0,
      direction: 'stable',
      alertLevel: null,
      previousScore: 0,
      currentScore,
      period,
    };
  }

  const delta = ((currentScore - previousScore) / previousScore) * 100;
  const absDelta = Math.abs(delta);

  let direction: TrendResult['direction'];
  if (delta > 0.5) direction = 'improving';
  else if (delta < -0.5) direction = 'declining';
  else direction = 'stable';

  let alertLevel: TrendResult['alertLevel'] = null;
  if (absDelta > TREND_THRESHOLDS.RED) {
    alertLevel = 'red';
  } else if (absDelta > TREND_THRESHOLDS.YELLOW) {
    alertLevel = 'yellow';
  }

  return {
    delta: Math.round(delta * 100) / 100,
    direction,
    alertLevel,
    previousScore,
    currentScore,
    period,
  };
}

/**
 * Generates alerts from a trend result.
 * Declining trends trigger alerts; improving trends do not.
 */
export function trendToAlerts(trend: TrendResult): Alert[] {
  const alerts: Alert[] = [];

  if (trend.direction === 'declining') {
    if (trend.alertLevel === 'red') {
      alerts.push({
        type: 'trend_red',
        level: 'red',
        message: `Mandatory structural intervention. The OSS Index declined ${Math.abs(trend.delta)}% (${trend.period}). Freeze expansion. Deploy governance override. Initiate Stabilization Cycle.`,
        details: { ...trend },
      });
    } else if (trend.alertLevel === 'yellow') {
      alerts.push({
        type: 'trend_yellow',
        level: 'yellow',
        message: `Escalate to board attention. The OSS Index declined ${Math.abs(trend.delta)}% (${trend.period}). Initiate diagnostic review of pressure sources and recovery bottlenecks.`,
        details: { ...trend },
      });
    }
  }

  return alerts;
}

/**
 * Analyzes trend across multiple historical records.
 * Compares the most recent record with the previous one.
 */
export function analyzeHistoryTrend(history: HistoryRecord[]): TrendResult | null {
  if (history.length < 2) return null;

  const sorted = [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const current = sorted[0];
  const previous = sorted[1];

  return analyzeTrend(
    current.theossindex,
    previous.theossindex,
    `${previous.timestamp} -> ${current.timestamp}`
  );
}
