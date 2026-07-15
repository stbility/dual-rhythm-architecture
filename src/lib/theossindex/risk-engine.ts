import type { RiskZone } from '@/types';

const RISK_ZONE_THRESHOLDS = {
  structuralAdvantage: 80,
  controlledStability: 65,
  fragileBalance: 50,
  destabilizationRisk: 35,
} as const;

export function toClassificationScore(auditScore: number): number {
  if (!Number.isFinite(auditScore) || auditScore < 0 || auditScore > 100) {
    throw new RangeError('TheOSSIndex audit score must be between 0 and 100.');
  }
  return Math.round(auditScore);
}

export function determineRiskZone(classificationScore: number): RiskZone {
  if (!Number.isInteger(classificationScore) || classificationScore < 0 || classificationScore > 100) {
    throw new RangeError('Risk classification score must be an integer between 0 and 100.');
  }
  if (classificationScore >= RISK_ZONE_THRESHOLDS.structuralAdvantage) return 'Structural Advantage';
  if (classificationScore >= RISK_ZONE_THRESHOLDS.controlledStability) return 'Controlled Stability';
  if (classificationScore >= RISK_ZONE_THRESHOLDS.fragileBalance) return 'Fragile Balance';
  if (classificationScore >= RISK_ZONE_THRESHOLDS.destabilizationRisk) return 'Destabilization Risk';
  return 'Structural Instability';
}

export function getRiskZoneRange(zone: RiskZone): { min: number; max: number } {
  const ranges: Record<RiskZone, { min: number; max: number }> = {
    'Structural Advantage': { min: 80, max: 100 },
    'Controlled Stability': { min: 65, max: 79 },
    'Fragile Balance': { min: 50, max: 64 },
    'Destabilization Risk': { min: 35, max: 49 },
    'Structural Instability': { min: 0, max: 34 },
  };
  return ranges[zone];
}

export function getRiskZoneInterpretation(zone: RiskZone): string {
  const interpretations: Record<RiskZone, string> = {
    'Structural Advantage': 'Competitive stability moat.',
    'Controlled Stability': 'Acceleration manageable.',
    'Fragile Balance': 'Volatility risk rising.',
    'Destabilization Risk': 'Recovery degradation visible.',
    'Structural Instability': 'High collapse probability.',
  };
  return interpretations[zone];
}
