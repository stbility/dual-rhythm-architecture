skills/dra-engine/SKILL.md

DUAL-RHYTHM ARCHITECTURE™

Engine Constitution Layer

File

skills/dra-engine/SKILL.md

Status

Production Version

Version

v1.0.0

System Status

Executable

Deployment Status

Production Ready

Authority Source

skills/dra-canonical/SKILL.md

PURPOSE

This document defines the executable engine layer of the Dual-Rhythm Architecture™ ecosystem.

The Engine Layer transforms canonical structures into executable system behavior.

All calculations, validations, dashboards, reports, APIs, assessments, simulations, visualizations, and AI-generated outputs must inherit from this layer.

This layer may execute canonical definitions.

This layer may not modify canonical definitions.

ENGINE AUTHORITY

The Engine Layer inherits authority from:

Canonical Constitution Layer

Published Academic Archive

Published DOI Records

Official Canonical Repository

If any conflict exists:

Canonical sources prevail.

ENGINE EXECUTION MODEL

Input

↓

Validation

↓

Calculation

↓

Risk Evaluation

↓

Dashboard Rendering

↓

Report Generation

↓

Historical Recording

↓

Output

CANONICAL INPUT CONTRACT

The OSS Index™ Engine accepts only four canonical variables.

ER

Execution Rhythm Score

Range:

0–100

PR

Pressure Regulation Score

Range:

0–100

RI

Recovery Integrity Score

Range:

0–100

A

Acceleration Intensity

Range:

0–100

No additional canonical variables may be introduced.

INPUT VALIDATION RULES

Before calculation:

All inputs must exist.

All inputs must be numeric.

All inputs must be between:

0–100

Invalid inputs must trigger:

Validation Error

No calculation may proceed.

CALCULATION AUTHORITY

The engine shall execute only the canonical formula.


Step 1

Structural Stability Core

SSC

SSC = (ER × PR × RI)^(1/3)


Step 2

Acceleration Adjustment

Adjusted Stability

Adjusted Stability = SSC / (1 + (A / 100))


Step 3

Final Score

The OSS Index™

The OSS Index™ = Adjusted Stability

Compact Form

The OSS Index™

=

(ER × PR × RI)^(1/3)

/

(1 + A/100)

No alternative formula may be used.

OUTPUT CONTRACT

Engine Output

{
"er":0,
"pr":0,
"ri":0,
"a":0,
"ssc":0,
"theossindex":0,
"risk_zone":"",
"alerts":[],
"timestamp":""
}

RISK ZONE ENGINE

80–100

Structural Advantage

65–79

Controlled Stability

50–64

Fragile Balance

35–49

Destabilization Risk

0–34

Structural Instability

Risk zones must be generated automatically.

EARLY WARNING ENGINE

When:

ER > 75

AND

PR > 70

AND

RI < 55

AND

A > 70

Trigger:

High Performance / Low Recovery Trap

Alert Level:

Red Alert

TREND ENGINE

Track:

ΔThe OSS Index™

/

ΔTime

Thresholds

8%

Yellow Alert

15%

Red Alert

Trend calculations must be stored historically.

DASHBOARD CONTRACT

Dashboard rendering
shall inherit
skills/dra-ui/SKILL.md

Required Components

The OSS Index™ Total Score

Four-Dimension Radar Chart

Three-Year Trend Curve

Recovery Integrity Trend Line

No dashboard implementation may remove these components.

REPORT ENGINE

The engine may generate:

Executive Assessment

Board Report

Benchmark Report

Governance Review

Historical Trend Report

Certification Assessment Report

All reports must include:

Timestamp

Input Variables

Calculated Score

Risk Zone

Alerts

Canonical Attribution

STORAGE CONTRACT

Required Tables

theossindex_scores   

Storage schema shall inherit
skills/dra-data/SKILL.md

theossindex_assessments

theossindex_reports

theossindex_history

theossindex_benchmarks

Historical records may not be overwritten.

Versioned storage required.

API CONTRACT

Endpoint implementation
shall inherit
skills/dra-api/SKILL.md

Required Endpoints

/api/theossindex/assessment

/api/theossindex/report

/api/theossindex/dashboard

/api/theossindex/history

All APIs must validate inputs before calculation.

AI EXECUTION BOUNDARY

AI MAY:

Read Inputs

Validate Inputs

Execute Formula

Generate Charts

Generate Reports

Generate Dashboards

Generate Explanations

Generate Benchmark Comparisons

AI MAY NOT:

Modify Formula

Modify Variables

Modify Risk Zones

Modify Layer Order

Modify Canonical Definitions

Modify Canonical Terminology

Override Constitutional Rules

ENGINE INTEGRITY RULE

The Engine Layer must preserve:

Calculation Integrity

Structural Integrity

Governance Integrity

Historical Integrity

Attribution Integrity

Canonical Integrity

SOURCE OF TRUTH

Canonical Constitution Layer

↓

Engine Constitution Layer

↓

Runtime Layer

↓

API Layer

↓

Application Layer

↓

Visualization Layer

↓

Deployment Layer


END OF ENGINE CONSTITUTION

DUAL-RHYTHM ARCHITECTURE™

Engine Constitution Layer

Version 1.0.0

Production Version

Deployment Ready

© 2026 李宽续（Li Kuanxu） All rights reserved. 