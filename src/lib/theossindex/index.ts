// ============================================================
// lib/theossindex — Unified Export
// The canonical calculation engine for The OSS Index.
//
// Conceptual Layer Architecture:
//   Physics Layer       -> physics.ts     (documentation, not computation)
//   Canonical Variables -> types/variables.ts
//   Measurement Layer   -> aggregation.ts (20 indicators -> ER/PR/RI/A)
//   Calculation Layer   -> engine.ts      (the ONLY formula)
//   Governance Layer    -> risk-engine.ts, threshold-engine.ts, trend-engine.ts
// ============================================================

// Physics Layer (documentation only)
export { PHYSICS_MODEL, PHYSICS_LAYER_VERSION } from './physics';

// Calculation Layer (the only formula)
export {
  calculateSSC,
  calculateTheOSSIndex,
  calculate,
  ENGINE_VERSION,
  FORMULA_VERSION,
} from './engine';

// Measurement Layer
export {
  aggregateDimension,
  aggregateAssessment,
  validateIndicators,
  validateAssessmentInput,
} from './aggregation';

// Validation
export {
  validateVariables,
  isValidScore,
  assertValidVariables,
  type ValidationResult,
} from './validation';

// Governance Layer — Risk Zone
export {
  determineRiskZone,
  getRiskZoneRange,
  getRiskZoneInterpretation,
} from './risk-engine';

// Governance Layer — Early Warning
export {
  checkEarlyWarning,
  checkVariableThresholds,
} from './threshold-engine';

// Governance Layer — Trend
export {
  analyzeTrend,
  trendToAlerts,
  analyzeHistoryTrend,
} from './trend-engine';
