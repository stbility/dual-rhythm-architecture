import type { Alert, TrendResult } from '@/types';

const TREND_THRESHOLDS = {
  absoluteGovernanceReview: 8,
  yellowRelativePercent: 8,
  redRelativePercent: 15,
} as const;

export function analyzeTrend(currentScore: number, previousScore: number, period: string): TrendResult {
  if (![currentScore, previousScore].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) {
    throw new RangeError('Trend scores must be finite numbers between 0 and 100.');
  }
  const absoluteDelta = currentScore - previousScore;
  const relativeDeltaPercent = previousScore === 0
    ? null
    : (absoluteDelta / previousScore) * 100;
  const declinePoints = previousScore - currentScore;
  const relativeDecline = relativeDeltaPercent === null ? 0 : -relativeDeltaPercent;

  return {
    absoluteDelta,
    relativeDeltaPercent,
    direction: absoluteDelta > 0 ? 'improving' : absoluteDelta < 0 ? 'declining' : 'stable',
    governanceReview: declinePoints > TREND_THRESHOLDS.absoluteGovernanceReview,
    alertLevel: relativeDecline > TREND_THRESHOLDS.redRelativePercent
      ? 'red'
      : relativeDecline > TREND_THRESHOLDS.yellowRelativePercent
        ? 'yellow'
        : null,
    previousScore,
    currentScore,
    period,
  };
}

export function trendToAlerts(trend: TrendResult): Alert[] {
  if (trend.direction !== 'declining') return [];
  const alerts: Alert[] = [];
  if (trend.governanceReview) {
    alerts.push({
      type: 'rhythm_governance_review',
      level: 'yellow',
      message: 'Rhythm Governance Review required: The OSS Index declined by more than 8 absolute points.',
      details: { ...trend },
    });
  }
  if (trend.alertLevel === 'red') {
    alerts.push({
      type: 'relative_decline_red',
      level: 'red',
      message: 'Red Alert: relative The OSS Index decline exceeded 15%.',
      details: { ...trend },
    });
  } else if (trend.alertLevel === 'yellow') {
    alerts.push({
      type: 'relative_decline_yellow',
      level: 'yellow',
      message: 'Yellow Alert: relative The OSS Index decline exceeded 8%.',
      details: { ...trend },
    });
  }
  return alerts.sort((a, b) => (a.level === 'red' ? -1 : 1) - (b.level === 'red' ? -1 : 1));
}
