DUAL-RHYTHM ARCHITECTURE™

Dynamic Runtime Layer

File

skills/dra-runtime/SKILL.md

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
skills/dra-engine/SKILL.md


---

PURPOSE

This document defines the runtime orchestration of the Dual-Rhythm Architecture™ ecosystem.

The Runtime Layer coordinates all canonical engines into one synchronized operational workflow.

It does not define formulas.

It does not redefine variables.

It does not modify calculations.

Its responsibility is runtime orchestration only.


---

RUNTIME RESPONSIBILITY

The Runtime Layer coordinates:

Input Collection

↓

Validation

↓

Calculation

↓

Visualization

↓

Interpretation

↓

Strategy Positioning

↓

Narrative Generation

↓

Persistence

↓

Realtime Refresh


---

FIVE-LAYER RUNTIME PIPELINE

The runtime sequence is immutable.

The Stability Triad Model™

↓

Dual-Rhythm Architecture™ Canvas™

↓

Organizational Sync-Stability Index™ (The OSS Index™)

↓

Rhythm Strategy Curve™

↓

Narrative Thread™

No layer may execute before its predecessor.


---

RUNTIME EXECUTION ORDER

Stage 1

Collect User Inputs

↓

Stage 2

Validate Inputs

↓

Stage 3

Execute The OSS Index™ Engine

↓

Stage 4

Refresh Canvas

↓

Stage 5

Refresh Dashboard

↓

Stage 6

Refresh Strategy Curve

↓

Stage 7

Refresh Narrative Thread

↓

Stage 8

Store History

↓

Stage 9

Generate Report


---

STATE MODEL

Every assessment produces a Runtime State.

Idle

↓

Collecting

↓

Validating

↓

Calculating

↓

Rendering

↓

Generating

↓

Completed

If validation fails:

Idle

↓

Validation Error

↓

Retry


---

RUNTIME SYNCHRONIZATION

Whenever calculation finishes:

Refresh:

Canvas

↓

The OSS Index™

↓

Radar

↓

Trend

↓

Strategy Curve

↓

Narrative Thread

↓

Dashboard

Everything updates from one calculation.

No independent refresh allowed.


---

EVENT MODEL

Supported Runtime Events

Assessment Started

Assessment Updated

Calculation Completed

Dashboard Refreshed

Report Generated

History Stored

Certification Triggered


---

REALTIME UPDATE RULE

Whenever any canonical input changes:

ER

PR

RI

A

The runtime shall automatically execute:

Validation

↓

Calculation

↓

Visualization

↓

Narrative

↓

Persistence

Manual refresh is prohibited.


---

DASHBOARD RENDER ORDER

The runtime shall render:

1. 

The OSS Index™

↓

2. 

Radar Chart

↓

3. 

Trend Curve

↓

4. 

Strategy Curve

↓

5. 

Narrative Thread

No component may render before calculation completes.


---

REPORT GENERATION FLOW

Assessment

↓

Calculation

↓

Risk Evaluation

↓

Trend Analysis

↓

Board Interpretation

↓

PDF Generation

↓

Historical Storage


---

HISTORY ENGINE

Every execution creates:

Timestamp

↓

Input Snapshot

↓

Output Snapshot

↓

Version

↓

User

↓

Assessment ID

Historical records are immutable.


---

SESSION MODEL

Each assessment owns:

Assessment ID

Session ID

Runtime Version

Formula Version

Timestamp


---

ERROR HANDLING

If validation fails:

Return Validation Error.

If calculation fails:

Return Engine Error.

If rendering fails:

Retry Rendering.

If storage fails:

Queue Persistence.


---

PERFORMANCE TARGET

Input Validation

<100 ms

Calculation

<100 ms

Dashboard Refresh

<500 ms

Full Runtime

<1000 ms


---

RUNTIME BOUNDARY

The Runtime Layer MAY:

Coordinate Engines

Trigger Calculations

Refresh Dashboards

Generate Reports

Store Results

Trigger Notifications

The Runtime Layer MAY NOT:

Modify Canonical Sources

Modify Variables

Modify Formulas

Modify Layer Order

Override Engine Rules

Override Constitution


---

RUNTIME INTEGRITY RULE

The Runtime Layer shall preserve:

Calculation Integrity

Visualization Integrity

Synchronization Integrity

Historical Integrity

Governance Integrity

Canonical Integrity


---

SOURCE OF TRUTH

Published Canonical Sources

↓

Canonical Constitution Layer

↓

Engine Constitution Layer

↓

Runtime Layer

↓

Application Layer

↓

Visualization Layer


---

END OF RUNTIME LAYER

DUAL-RHYTHM ARCHITECTURE™

Dynamic Runtime Layer

Version 1.0.0

Production Version

Deployment Ready

SKILL 1
dra-canonical
        │
        │ 定义真源（Source of Truth）
        ▼
SKILL 2
dra-engine
        │
        │ 定义如何计算（Calculation Contract）
        ▼
SKILL 3
dra-runtime
        │
        │ 定义五层如何实时联动（Execution Flow）
        ▼
Next.js
Dashboard
API
Supabase
PDF


© 2026 李宽续（Li Kuanxu） All rights reserved.
