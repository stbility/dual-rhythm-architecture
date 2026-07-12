// ============================================================
// [Physics Layer] — WHY the system is designed this way
// This is the ACADEMIC foundation, NOT a computational formula.
// It does NOT participate in program calculation.
// Inherited from: Zenodo DOI records / Published PDF
// ============================================================

export const PHYSICS_MODEL = {
  principle: 'Instability Risk = Acceleration / Recovery Integrity',
  amplifier: 'A (Acceleration Intensity) — risk amplifier',
  coreVariable: 'RI (Recovery Integrity) — stability core variable',
  structuralFactors: ['ER (Execution Rhythm)', 'PR (Pressure Regulation)', 'RI (Recovery Integrity)'],
  note: 'This is the academic foundation, not a computational formula. It does not participate in program calculation. The Calculation Layer (engine.ts) handles all computation.',
  source: 'Zenodo DOI: 10.5281/zenodo.19941449',
  founder: 'Li Kuanxu',
  orcid: '0009-0006-7346-3999',
} as const;

export const PHYSICS_LAYER_VERSION = '1.0.0';
