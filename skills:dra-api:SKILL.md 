DUAL-RHYTHM ARCHITECTURE™

API Contract Layer

File

skills/dra-api/SKILL.md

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
skills/dra-runtime/SKILL.md


---

PURPOSE

This document defines the immutable API contract of the Dual-Rhythm Architecture™ ecosystem.

The API Layer provides the official communication interface between applications, dashboards, AI agents, enterprise systems, databases, and external integrations.

All API implementations shall inherit from this contract.

No implementation may redefine canonical structures, formulas, variables, namespaces, or execution order.


---

API RESPONSIBILITY

The API Layer shall:

Receive Requests

↓

Validate Requests

↓

Invoke Engine

↓

Return Results

↓

Persist Records

↓

Trigger Runtime Synchronization


---

API AUTHORITY

The API Layer inherits authority from:

Published Canonical Sources

↓

Canonical Constitution Layer

↓

Engine Constitution Layer

↓

Runtime Layer

No API implementation may override upstream authority.


---

API VERSION

Version

v1

Base Path

/api

Future versions shall preserve backward compatibility unless a constitutional change is approved.


---

CANONICAL API NAMESPACE

The official namespace is immutable.

/api/theossindex

No alternative namespace may replace:

TheOSSIndex


---

REQUIRED ENDPOINTS

Assessment

POST

/api/theossindex/assessment

Dashboard

GET

/api/theossindex/dashboard

History

GET

/api/theossindex/history

Report

POST

/api/theossindex/report

Benchmark

GET

/api/theossindex/benchmark

Certification

POST

/api/theossindex/certification


---

REQUEST CONTRACT

Assessment Request

{
  "er": 0,
  "pr": 0,
  "ri": 0,
  "a": 0
}

Only canonical variables are accepted.

No additional canonical variables may be introduced.


---

VALIDATION CONTRACT

Required Fields

ER

PR

RI

A

Rules

All fields required

Numeric only

Range

0–100

Invalid requests shall return validation errors.


---

RESPONSE CONTRACT

Assessment Response

{
  "assessmentId": "",
  "timestamp": "",
  "version": "v1",
  "er": 0,
  "pr": 0,
  "ri": 0,
  "a": 0,
  "ssc": 0,
  "theossindex": 0,
  "riskZone": "",
  "alerts": [],
  "status": "success"
}


---

REPORT RESPONSE

Report generation returns:

Report ID

Assessment ID

Generated Time

Report Status

Download URL


---

HISTORY RESPONSE

Each record contains:

Assessment ID

Timestamp

Variables

The OSS Index™

Risk Zone

Trend

Version


---

ERROR CONTRACT

Standard Error Response

{
  "status": "error",
  "code": "",
  "message": "",
  "timestamp": ""
}


---

STATUS CODES

200

Success

201

Created

400

Validation Error

401

Unauthorized

403

Forbidden

404

Not Found

409

Conflict

422

Calculation Error

500

Internal Error


---

AUTHENTICATION

Authentication shall occur before engine execution.

Unauthenticated requests shall not invoke the engine.


---

RUNTIME TRIGGER

Successful assessment automatically triggers:

Calculation

↓

Dashboard Refresh

↓

Strategy Update

↓

Narrative Update

↓

History Storage

↓

Report Availability


---

API INTEGRITY RULE

The API Layer shall preserve:

Canonical Integrity

Calculation Integrity

Namespace Integrity

Version Integrity

Governance Integrity


---

API BOUNDARY

The API Layer MAY:

Receive Requests

Validate Inputs

Invoke Runtime

Return Results

Generate Reports

Store History

The API Layer MAY NOT:

Modify Formulas

Modify Variables

Modify Canonical Structures

Modify Layer Order

Override Constitutional Rules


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

API Contract Layer

↓

Application Layer


---

END OF API CONTRACT

DUAL-RHYTHM ARCHITECTURE™

API Contract Layer

Version 1.0.0

Production Version

Deployment Ready


---

The API Layer shall not:

Define formulas

Define variables

Modify calculations

Access database structures directly

Bypass Runtime Layer


---

工程四个永久核心规范文件：

1. skills/dra-canonical/SKILL.md（宪法层）


2. skills/dra-engine/SKILL.md（计算引擎层）


3. skills/dra-runtime/SKILL.md（运行时联动层）


4. skills/dra-api/SKILL.md（接口契约层）

© 2026 Li 李宽续（Li Kuanxu） All rights reserved.