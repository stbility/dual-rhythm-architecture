import React from 'react';
import { Circle, Document, Line, Page, Polyline, StyleSheet, Svg, Text, Text as SvgText, View } from '@react-pdf/renderer';
import { buildStrategyComparison, type StrategyComparisonPoint } from '@/lib/strategy';
import { INDICATORS, type RuntimeOutput } from '@/types';
import { REPORT_VARIANTS, type PaidReportVariant } from './report-variants';

const styles = StyleSheet.create({
  page: { backgroundColor: '#0b1018', color: '#e8edf4', fontFamily: 'Helvetica', fontSize: 9, paddingBottom: 48, paddingHorizontal: 40, paddingTop: 38 },
  eyebrow: { color: '#66d9c7', fontSize: 8, letterSpacing: 1.2, marginBottom: 7, textTransform: 'uppercase' },
  title: { fontFamily: 'Helvetica-Bold', fontSize: 22, marginBottom: 5 },
  subtitle: { color: '#9aa8b8', fontSize: 9, marginBottom: 18 },
  section: { marginBottom: 16 },
  heading: { borderBottomColor: '#263447', borderBottomWidth: 1, fontFamily: 'Helvetica-Bold', fontSize: 13, marginBottom: 9, paddingBottom: 5 },
  body: { color: '#c5cfdb', lineHeight: 1.45 },
  principle: { backgroundColor: '#101d27', borderColor: '#244b5f', borderRadius: 5, borderWidth: 1, fontFamily: 'Courier', fontSize: 13, marginBottom: 14, padding: 14 },
  grid: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  metric: { backgroundColor: '#151e2b', borderColor: '#263447', borderRadius: 5, borderWidth: 1, padding: 10, width: '31%' },
  metricLabel: { color: '#9aa8b8', fontSize: 7, letterSpacing: 0.6, marginBottom: 4, textTransform: 'uppercase' },
  metricValue: { fontFamily: 'Helvetica-Bold', fontSize: 15 },
  moduleGrid: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 5 },
  module: { backgroundColor: '#111925', borderColor: '#263447', borderRadius: 4, borderWidth: 1, padding: 5, width: '49%' },
  moduleTitle: { color: '#66d9c7', fontFamily: 'Helvetica-Bold', fontSize: 8, marginBottom: 3 },
  moduleDefinition: { color: '#d5dde7', fontSize: 6.4, lineHeight: 1.25, marginBottom: 2 },
  moduleSignals: { color: '#8fa0b3', fontSize: 5.8, lineHeight: 1.2, marginBottom: 2 },
  small: { color: '#aeb9c7', fontSize: 7, lineHeight: 1.35 },
  item: { backgroundColor: '#111925', borderLeftColor: '#66d9c7', borderLeftWidth: 2, marginBottom: 7, padding: 9 },
  itemTitle: { fontFamily: 'Helvetica-Bold', fontSize: 9, marginBottom: 3 },
  risk: { backgroundColor: '#29141a', borderColor: '#87384b', borderRadius: 5, borderWidth: 1, marginBottom: 12, padding: 12 },
  chart: { backgroundColor: '#111925', borderColor: '#263447', borderRadius: 5, borderWidth: 1, marginBottom: 12, padding: 9 },
  legend: { display: 'flex', flexDirection: 'row', gap: 14, marginBottom: 8 },
  legendText: { color: '#c5cfdb', fontSize: 7 },
  annotation: { borderLeftColor: '#42c98f', borderLeftWidth: 2, marginBottom: 5, paddingLeft: 7 },
  narrativeItem: { backgroundColor: '#111925', borderLeftColor: '#66d9c7', borderLeftWidth: 2, marginBottom: 4, padding: 6 },
  narrativeTitle: { fontFamily: 'Helvetica-Bold', fontSize: 7.5, marginBottom: 2 },
  narrativeBody: { color: '#c5cfdb', fontSize: 6.5, lineHeight: 1.25 },
  narrativeMeta: { color: '#8492a5', fontSize: 5.5, marginTop: 2 },
  footer: { bottom: 20, color: '#738195', fontSize: 7, left: 0, position: 'absolute', textAlign: 'center', width: '100%' },
});

interface ExecutiveReportProps {
  runtime: RuntimeOutput;
  variant: PaidReportVariant;
  onRender?: (props: unknown) => void;
}

export function ExecutiveReport({ runtime, variant, onRender }: ExecutiveReportProps) {
  const { index } = runtime;
  const reportDefinition = REPORT_VARIANTS[variant];
  const indicatorById = new Map(INDICATORS.map((indicator) => [indicator.id, indicator]));
  const scenario = runtime.strategy;
  const comparison = buildStrategyComparison({
    currentRaw: runtime.measurement.raw,
    currentScore: runtime.index.theossindex,
    currentRiskZone: runtime.index.riskZone,
    scenario,
  });

  return <Document title={`${reportDefinition.title} - ${runtime.assessmentId}`} author="Dual-Rhythm Architecture" subject="Five-layer organizational stability report" onRender={onRender}>
    <ReportPage runtime={runtime} layer="Layer 1">
      <Text style={styles.eyebrow}>Dual-Rhythm Architecture - {reportDefinition.title}</Text>
      <Text style={styles.title}>The Stability Triad Model™</Text>
      <Text style={styles.subtitle}>Physics authority and executive summary - Assessment {runtime.assessmentId}</Text>
      <View style={styles.item}><Text style={styles.itemTitle}>Product delivery scope</Text><Text style={styles.body}>{reportDefinition.scope}</Text></View>
      <View style={styles.section}><Text style={styles.heading}>Physics principle</Text><Text style={styles.principle}>{'Instability Risk proportional to\nAcceleration / Recovery Integrity'}</Text><Text style={styles.body}>Acceleration is a risk amplifier. Recovery Integrity is the core stability variable. ER, PR, and RI jointly describe structural stability. This physics layer explains why the architecture exists and does not calculate the organization.</Text></View>
      <View style={styles.section}><Text style={styles.heading}>Executive summary</Text><Text style={styles.body}>The OSS Index™ is {index.theossindex}/100 in the {index.riskZone} zone. The software calculation uses only ER, PR, RI, and A through the canonical TheOSSIndex algorithm. Every value in this report is read from the same immutable Runtime snapshot used by the Dashboard.</Text></View>
      <View style={styles.grid}>{[['ER', index.er, 'Execution Rhythm'], ['PR', index.pr, 'Pressure Regulation'], ['RI', index.ri, 'Recovery Integrity'], ['A', index.a, 'Acceleration Intensity']].map(([label, value, name]) => <View key={label as string} style={styles.metric}><Text style={styles.metricLabel}>{name}</Text><Text style={styles.metricValue}>{label} {value}</Text></View>)}</View>
    </ReportPage>

    <ReportPage runtime={runtime} layer="Layer 2">
      <Text style={styles.eyebrow}>Layer 2 - Mapping</Text><Text style={styles.title}>Dual-Rhythm Architecture™ Canvas™</Text><Text style={styles.subtitle}>9 Rhythm Modules - 20 canonical indicators - Canvas Contract {runtime.canvas.canvasVersion}</Text>
      <Text style={styles.body}>It is not a productivity tool. It is a system for designing organizational rhythm. Definitions and observable signals guide evidence collection; they do not calculate or certify the organization.</Text>
      <View style={styles.moduleGrid}>{runtime.canvas.modules.map((module) => <View key={module.id} style={styles.module} wrap={false}><Text style={styles.moduleTitle}>{module.label}</Text><Text style={styles.moduleDefinition}>{module.definition}</Text><Text style={styles.moduleSignals}>Observable signals: {module.observableSignals.join('; ')}</Text><Text style={styles.small}>{module.indicatorIds.map((id) => `${indicatorById.get(id)?.label ?? id} [raw ${runtime.measurement.raw[id]}, normalized ${runtime.measurement.normalized[id]}]`).join(' | ')}</Text></View>)}</View>
      <Text style={styles.body}>Canvas performs mapping only. It does not calculate module scores or score a second time. Guidance version {runtime.canvas.guidanceVersion}.</Text>
    </ReportPage>

    <ReportPage runtime={runtime} layer="Layer 3">
      <Text style={styles.eyebrow}>Layer 3 - Calculation and governance</Text><Text style={styles.title}>The OSS Index™</Text><Text style={styles.subtitle}>Canonical calculation - Formula {runtime.versions.formulaVersion} - Engine {runtime.versions.engineVersion}</Text>
      <View style={styles.risk}><Text style={styles.metricLabel}>Current governance state</Text><Text style={styles.metricValue}>{index.theossindex}/100 - {index.riskZone}</Text><Text style={styles.small}>Full precision audit value {index.theossindexAudit} - SSC {index.ssc}</Text></View>
      <View style={styles.grid}>{[['ER', index.er], ['PR', index.pr], ['RI', index.ri], ['A', index.a]].map(([label, value]) => <View key={label as string} style={styles.metric}><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>)}</View>
      <View style={styles.section}><Text style={styles.heading}>Governance alerts</Text>{index.alerts.length ? index.alerts.map((alert) => <View key={alert.type} style={styles.item}><Text style={styles.itemTitle}>{alert.level.toUpperCase()} - {alert.type}</Text><Text style={styles.body}>{alert.message}</Text></View>) : <Text style={styles.body}>No threshold alert was triggered in this snapshot. Continue the agreed assessment cadence and review changes over time.</Text>}</View>
      <View style={styles.section}><Text style={styles.heading}>Trend state</Text><Text style={styles.body}>{runtime.trend ? `Direction ${runtime.trend.direction}. Previous ${runtime.trend.previousScore}; current ${runtime.trend.currentScore}; absolute delta ${runtime.trend.absoluteDelta}; relative delta ${runtime.trend.relativeDeltaPercent ?? 'not available'} percent.` : 'This is the first available assessment snapshot. A trend is created only from real adjacent assessments.'}</Text></View>
    </ReportPage>

    <ReportPage runtime={runtime} layer="Layer 4">
      <Text style={styles.eyebrow}>Layer 4 - Explicit scenario</Text><Text style={styles.title}>Rhythm Strategy Curve™</Text><Text style={styles.subtitle}>{variant === 'ceo-diagnostic' ? 'Point-in-time governance scope - no continuing monitoring entitlement' : `Scenario Contract ${scenario?.version ?? '1.0.0'} - Scenario, not prediction`}</Text>
      {scenario ? <><View style={styles.section}><Text style={styles.heading}>{scenario.name}</Text><Text style={styles.body}>This path was explicitly set by the user. Each milestone was calculated through the same Measurement Contract and TheOSSIndex engine. The red line holds the current score as a stated baseline assumption; the green line contains only explicit Scenario outputs. Neither line is a prediction.</Text></View><StrategyChart points={comparison} /><View style={styles.section}><Text style={styles.heading}>Canvas structure annotations</Text>{comparison.slice(1).map((point) => <View key={point.horizonMonths} style={styles.annotation}><Text style={styles.small}>{point.horizonMonths} months - score {point.dualRhythmScenario}, RI {scenario.milestones.find(({ horizonMonths }) => horizonMonths === point.horizonMonths)?.output.ri} - {point.affectedModules.length ? point.affectedModules.map(({ label }) => label).join(', ') : 'No module change from current inputs'}</Text></View>)}</View></> : <View style={styles.item}><Text style={styles.itemTitle}>No explicit Scenario in this report snapshot</Text><Text style={styles.body}>The layer remains structurally present. No forecast was invented and no automatic prediction was generated.</Text></View>}
    </ReportPage>

    <ReportPage runtime={runtime} layer="Layer 5">
      <Text style={styles.eyebrow}>Layer 5 - Governance record</Text><Text style={styles.title}>Narrative Thread™</Text><Text style={styles.subtitle}>Deterministic interpretation and append-only operating timeline</Text>
      {runtime.narrative.length ? runtime.narrative.map((entry) => <View key={entry.id} style={styles.narrativeItem} wrap={false}><Text style={styles.narrativeTitle}>{entry.category.toUpperCase()} - {entry.title}</Text><Text style={styles.narrativeBody}>{entry.body}</Text><Text style={styles.narrativeMeta}>Rule {entry.ruleId} - Template {entry.templateVersion} - {entry.createdAt}</Text></View>) : <Text style={styles.body}>No Narrative entry was included in this report snapshot.</Text>}
      <View style={styles.section}><Text style={styles.heading}>Canonical attribution</Text><Text style={styles.body}>Canonical {runtime.versions.canonicalVersion} - Measurement {runtime.versions.measurementVersion} - Formula {runtime.versions.formulaVersion} - Engine {runtime.versions.engineVersion} - Runtime {runtime.versions.runtimeVersion} - Template {runtime.versions.templateVersion} - Data {runtime.versions.dataVersion}</Text></View>
    </ReportPage>
  </Document>;
}

function StrategyChart({ points }: { points: StrategyComparisonPoint[] }) {
  const x = (index: number) => 30 + index * 94;
  const y = (score: number) => 112 - score * 0.85;
  const baselinePoints = points.map((point, index) => `${x(index)},${y(point.traditionalBaseline)}`).join(' ');
  const scenarioPoints = points.map((point, index) => `${x(index)},${y(point.dualRhythmScenario)}`).join(' ');

  return <View style={styles.chart} wrap={false}>
    <View style={styles.legend}><Text style={styles.legendText}>RED - Traditional baseline</Text><Text style={styles.legendText}>GREEN - Dual-Rhythm scenario</Text></View>
    <Svg width="100%" height={135} viewBox="0 0 440 135">
      {[0, 25, 50, 75, 100].map((score) => <React.Fragment key={score}><Line x1={28} y1={y(score)} x2={414} y2={y(score)} stroke="#263447" strokeWidth={0.6} /><SvgText x={2} y={y(score) + 2} fill="#738195" style={{ fontSize: 6 }}>{score}</SvgText></React.Fragment>)}
      <Polyline points={baselinePoints} fill="none" stroke="#d95d68" strokeWidth={2.2} />
      <Polyline points={scenarioPoints} fill="none" stroke="#42c98f" strokeWidth={2.2} />
      {points.map((point, index) => <React.Fragment key={point.horizonMonths}>
        <Circle cx={x(index)} cy={y(point.traditionalBaseline)} r={2.7} fill="#d95d68" />
        <Circle cx={x(index)} cy={y(point.dualRhythmScenario)} r={2.7} fill="#42c98f" />
        <SvgText x={x(index) - 9} y={128} fill="#aeb9c7" style={{ fontSize: 7 }}>{point.horizon}</SvgText>
        <SvgText x={x(index) - 7} y={y(point.dualRhythmScenario) - 6} fill="#42c98f" style={{ fontSize: 6 }}>{point.dualRhythmScenario}</SvgText>
      </React.Fragment>)}
    </Svg>
  </View>;
}

function ReportPage({ runtime, layer, children }: { runtime: RuntimeOutput; layer: string; children: React.ReactNode }) {
  return <Page size="A4" style={styles.page}><View>{children}</View><Text style={styles.footer} render={({ pageNumber, totalPages }) => `${layer} - Assessment ${runtime.assessmentId.slice(0, 8)} - Page ${pageNumber} of ${totalPages}`} fixed /></Page>;
}
