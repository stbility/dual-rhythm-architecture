import { describe, expect, it } from 'vitest';
import {
  analyzeTrend,
  checkEarlyWarning,
  detectNonlinearRiskCondition,
  trendToAlerts,
} from '..';

describe('TheOSSIndex governance', () => {
  it('uses strict trap thresholds', () => {
    expect(checkEarlyWarning({ er: 76, pr: 71, ri: 54, a: 71 })[0]?.level).toBe('red');
    expect(checkEarlyWarning({ er: 75, pr: 71, ri: 54, a: 71 })).toEqual([]);
  });

  it('separates absolute-point review from relative decline alerts', () => {
    expect(analyzeTrend(72, 80, 'Q1 → Q2').governanceReview).toBe(false);
    const review = analyzeTrend(71, 80, 'Q1 → Q2');
    expect(review.governanceReview).toBe(true);
    expect(review.alertLevel).toBe('yellow');
  });

  it('uses strict relative thresholds and Red priority', () => {
    expect(analyzeTrend(92, 100, 'Q1 → Q2').alertLevel).toBeNull();
    expect(analyzeTrend(91.99, 100, 'Q1 → Q2').alertLevel).toBe('yellow');
    expect(analyzeTrend(85, 100, 'Q1 → Q2').alertLevel).toBe('yellow');
    const red = analyzeTrend(84.99, 100, 'Q1 → Q2');
    expect(red.alertLevel).toBe('red');
    expect(trendToAlerts(red)[0]?.level).toBe('red');
  });

  it('does not create relative percentages from a zero baseline', () => {
    expect(analyzeTrend(10, 0, 'Q1 → Q2').relativeDeltaPercent).toBeNull();
  });

  it('detects two consecutive RI declines while A rises', () => {
    expect(detectNonlinearRiskCondition([
      { quarter: 'Q1', ri: 70, a: 50 },
      { quarter: 'Q2', ri: 65, a: 55 },
      { quarter: 'Q3', ri: 60, a: 60 },
    ])[0]?.type).toBe('nonlinear_risk_condition');
    expect(detectNonlinearRiskCondition([
      { quarter: 'Q1', ri: 70, a: 50 },
      { quarter: 'Q2', ri: 65, a: 55 },
      { quarter: 'Q3', ri: 66, a: 60 },
    ])).toEqual([]);
  });
});
