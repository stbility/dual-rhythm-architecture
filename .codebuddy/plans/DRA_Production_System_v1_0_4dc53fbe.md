---
name: DRA Production System v1.0
overview: 基于 8 层宪法规范，按指定开发顺序构建 Dual-Rhythm Architecture™ 企业级生产系统，涵盖 8 个 Package：核心计算引擎、统一类型、Supabase 数据层、API 契约、五层可视化仪表盘、AI 解释层、认证订阅支付、部署上线。所有代码严格继承 canonical 定义，不可修改公式/变量/命名空间/架构顺序。
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - Glassmorphism
    - Premium Dark
    - Executive Dashboard
    - Data Visualization
    - Boardroom Ready
  fontSystem:
    fontFamily: Montserrat
    heading:
      size: 36px
      weight: 700
    subheading:
      size: 20px
      weight: 600
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#0EA5E9"
      - "#0284C7"
      - "#0369A1"
    background:
      - "#0A0F1E"
      - "#111827"
      - "#1E293B"
    text:
      - "#F8FAFC"
      - "#CBD5E1"
      - "#94A3B8"
    functional:
      - "#10B981"
      - "#F59E0B"
      - "#F97316"
      - "#EF4444"
todos:
  - id: setup-scaffold-types
    content: 初始化 Next.js 15 项目脚手架，配置 TypeScript strict / Tailwind CSS 4 / ESLint / path aliases，定义全部共享类型（CanonicalVariables、EngineOutput、AssessmentInput、AssessmentResponse、DashboardData、ReportConfig 等）
    status: completed
  - id: build-calculation-engine
    content: 实现 lib/theossindex 计算引擎：SSC = (ER×PR×RI)^(1/3)、The OSS Index™ = SSC/(1+A/100)、输入验证（0-100 数值）、风险区间判定（5 级）、早期预警（ER>75 AND PR>70 AND RI
    status: completed
    dependencies:
      - setup-scaffold-types
---

## 产品概述

Dual-Rhythm Architecture™ 生产级企业治理平台——面向 CEO 与董事会的结构化领导力控制系统。系统接收 20 个评估指标，计算 ER/PR/RI/A 四维分数，执行 canonical 公式生成 The OSS Index™ 总分，输出风险区间、趋势分析、五层动态可视化、Rhythm Strategy Curve™、Narrative Thread™、Executive Summary、Board Report 及 PDF 报告。

## 核心功能

- **评估引擎**：20 指标输入 → 加权聚合为 ER/PR/RI/A（各 0–100）→ SSC = (ER × PR × RI)^(1/3) → The OSS Index™ = SSC / (1 + A/100) → 风险区间 → 早期预警 → 趋势告警
- **五层可视化仪表盘**：Stability Triad Model™ → DRA Canvas™ → The OSS Index™ → Rhythm Strategy Curve™ → Narrative Thread™（顺序不可变）
- **Board Dashboard**：The OSS Index™ 总分、四维雷达图、三年趋势曲线、RI 趋势线、风险区间、Benchmark 定位
- **报告生成**：Executive Summary、Board Report、PDF 导出、邮件投递
- **AI 解释层**：结果解读、Narrative Thread™ 生成、治理建议（基于规则与模板，不修改公式）
- **认证与订阅**：Supabase Auth（Email/Google/Microsoft/Apple）、Stripe 四层订阅（Free €0 / Professional $55 / Team $299/mo / Enterprise Custom）
- **历史与基准**：不可覆写的历史记录、行业 Benchmark 对比、趋势 Δ 分析（>8% Yellow / >15% Red）
- **认证服务**：ORG™ Stability Certification™ 路径

## 商业产品矩阵

| 功能 | Free | Professional | Team | Enterprise |
| --- | --- | --- | --- | --- |
| Assessment | ✓ | ✓ | ✓ | ✓ |
| Dashboard | 简版 | ✓ | ✓ | ✓ |
| The OSS Index™ | ✓ | ✓ | ✓ | ✓ |
| Radar Chart | — | ✓ | ✓ | ✓ |
| PDF Report | — | ✓ | ✓ | ✓ |
| History | — | — | ✓ | ✓ |
| Benchmark | — | — | ✓ | ✓ |
| Narrative Thread™ | — | ✓ | ✓ | ✓ |
| Strategy Curve | — | ✓ | ✓ | ✓ |
| Multi-user | — | — | ✓ | ✓ |
| API | — | — | ✓ | ✓ |
| Certification | — | — | — | ✓ |


## 宪法合规声明

所有实现继承自 8 层 SKILL.md 规范。公式、变量、命名空间（TheOSSIndex）、API 前缀（/api/theossindex）、数据库前缀（theossindex_）、五层闭环顺序、创始人署名（李宽续 / Li Kuanxu, ORCID: 0009-0006-7346-3999）均不可修改。

## 技术栈

| 层级 | 技术 | 用途 |
| --- | --- | --- |
| 前端框架 | Next.js 15 (App Router) + React 19 | SSR/SSG、API Routes、路由 |
| 语言 | TypeScript 5 (strict) | 全栈类型安全 |
| 样式 | Tailwind CSS 4 | 原子化 CSS、响应式 |
| 组件库 | shadcn/ui | 可访问的、可定制的企业级组件 |
| 图表 | Recharts | 雷达图、趋势曲线、柱状图 |
| 数据库 | Supabase (PostgreSQL) | 关系型存储、RLS、Storage |
| 认证 | Supabase Auth | Email/Google/Microsoft/Apple OAuth |
| 支付 | Stripe | 订阅管理、Webhook、计费 |
| 邮件 | Resend | 事务邮件、报告投递 |
| PDF | @react-pdf/renderer | React 组件 → PDF 生成 |
| 客户端状态 | Zustand | 轻量状态管理 |
| 部署 | Vercel | Serverless、Edge、自动 CI/CD |
| 版本控制 | GitHub (production/main/develop) | 宪法规定的分支策略 |


## 实现方案

### 核心策略

系统严格遵循 canonical 真源层级：`Published Canonical Sources → Canonical → Engine → Runtime → API → Data → Agent → UI → Deployment`。每层只继承不重定义。

**计算流程**：

```
20 评估指标 (5×4)
    ↓ [聚合] 加权平均 → ER, PR, RI, A (各 0–100)
    ↓ [验证] 数值存在性、类型、范围校验
    ↓ [计算] SSC = (ER × PR × RI)^(1/3)
    ↓ [计算] The OSS Index™ = SSC / (1 + A/100)
    ↓ [风险] 5 级区间判定
    ↓ [预警] ER>75 AND PR>70 AND RI<55 AND A>70 → Red Alert
    ↓ [趋势] ΔThe OSS Index™ / ΔTime → Yellow(>8%) / Red(>15%)
    ↓ [可视化] 五层闭环渲染
    ↓ [叙事] Narrative Thread™ 生成
    ↓ [持久化] 不可覆写历史记录
    ↓ [报告] PDF 生成 + 邮件投递
```

### 关键技术决策

1. **20 指标聚合方式**：每个维度的 5 个子指标通过加权平均聚合为维度分数，默认等权（各 0.2），可通过配置覆盖。这是实现细节，不修改 canonical 公式——canonical 公式仅操作 ER/PR/RI/A 四个变量。

2. **服务端计算**：The OSS Index™ 始终在服务端通过 `lib/theossindex` 引擎计算。UI 层永不计算、永不评分、永不解释——仅渲染 Runtime 输出（dra-ui 宪法要求）。

3. **不可变历史**：每次计算创建一条永久历史记录（INSERT only，无 UPDATE/DELETE）。符合 dra-data 的 "Historical records shall never be overwritten" 规则。

4. **实时同步**：当 ER/PR/RI/A 任一输入变化时，Runtime 自动重新执行完整管线（验证 → 计算 → 可视化 → 叙事 → 持久化），禁止手动刷新（dra-runtime 要求）。

5. **命名空间合规**：全代码库使用 `TheOSSIndex`（禁止 OSS/OSSI），API 路径 `/api/theossindex/*`，数据库表 `theossindex_*`。

### 性能目标（来自 dra-runtime）

| 操作 | 目标 |
| --- | --- |
| Input Validation | < 100ms |
| Calculation | < 100ms |
| Dashboard Refresh | < 500ms |
| Full Runtime | < 1000ms |


## 架构设计

### 系统架构

```mermaid
graph TB
    subgraph "Canonical Layer (Immutable)"
        CL[8× SKILL.md]
    end
    
    subgraph "Engine Layer"
        ENG[lib/theossindex]
        ENG -->|SSC formula| CALC[Calculation]
        ENG -->|0-100 check| VAL[Validation]
        ENG -->|5 zones| RISK[Risk Engine]
        ENG -->|Δ/ΔTime| TREND[Trend Engine]
        ENG -->|ER>75 AND PR>70 AND RI<55 AND A>70| THRESH[Threshold Engine]
    end
    
    subgraph "Data Layer"
        DB[(Supabase PostgreSQL)]
        DB --> theossindex_assessments
        DB --> theossindex_scores
        DB --> theossindex_history
        DB --> theossindex_reports
        DB --> theossindex_benchmarks
        DB --> theossindex_certifications
        DB --> theossindex_audit
    end
    
    subgraph "API Layer"
        API[/api/theossindex/*]
        API -->|POST| A1[assessment]
        API -->|GET| A2[dashboard]
        API -->|GET| A3[history]
        API -->|POST| A4[report]
        API -->|GET| A5[benchmark]
        API -->|POST| A6[certification]
    end
    
    subgraph "Agent Layer"
        AGENT[AI Agent]
        AGENT -->|interpret| INTERP[Result Interpretation]
        AGENT -->|generate| NARR[Narrative Thread™]
        AGENT -->|generate| REP[Report Generation]
    end
    
    subgraph "UI Layer"
        UI[Next.js Dashboard]
        UI --> D1[The OSS Index™ Score]
        UI --> D2[Radar Chart]
        UI --> D3[Trend Curve]
        UI --> D4[RI Trend Line]
        UI --> D5[Five-Layer Visualization]
    end
    
    subgraph "Auth & Payment"
        AUTH[Supabase Auth]
        STRIPE[Stripe Subscriptions]
        EMAIL[Resend]
    end
    
    CL --> ENG
    ENG --> API
    API --> DB
    API --> AGENT
    AGENT --> UI
    AUTH --> UI
    STRIPE --> AUTH
    EMAIL --> API
```

### 数据流

用户输入 20 指标 → 前端聚合为 ER/PR/RI/A → POST /api/theossindex/assessment → 引擎验证 → 引擎计算 SSC + The OSS Index™ → 风险区间判定 → 早期预警检查 → 趋势分析 → 持久化到 Supabase（assessments + scores + history）→ AI Agent 生成 Narrative Thread™ → 返回完整结果 → UI 渲染五层可视化 → 可选生成 PDF 报告 → 邮件投递

## 目录结构

```
dra-skills_v1/
├── [EXISTING] skills_dra-canonical_SKILL.md          # 宪法层（不可变）
├── [EXISTING] skills:dra-engine:SKILL.md             # 引擎规范
├── [EXISTING] skills:dra-runtime:SKILL.md .md        # 运行时规范
├── [EXISTING] skills:dra-api:SKILL.md                # API 规范
├── [EXISTING] skills:dra-data:SKILL.md               # 数据规范
├── [EXISTING] skills:dra-agent:SKILL.md              # 智能体规范
├── [EXISTING] skills:dra-ui:SKILL.md                 # UI 规范
├── [EXISTING] skills:dra-deployment:SKILL.md         # 部署规范
├── [EXISTING] Product Catalog v1.0                   # 产品定价矩阵
│
├── package.json                           # [NEW] 项目依赖（Next.js, React, Supabase, Stripe, Recharts, @react-pdf/renderer, Zustand, Resend）
├── next.config.ts                         # [NEW] Next.js 配置（App Router, 图片域名, 实验性特性）
├── tailwind.config.ts                     # [NEW] Tailwind 配置（custom colors: risk-zone green/yellow/orange/red）
├── tsconfig.json                          # [NEW] TypeScript strict 配置，path aliases (@/*)
├── .env.local                             # [NEW] 环境变量（Supabase URL/Key, Stripe Key, Resend Key）
├── middleware.ts                          # [NEW] Supabase Auth 中间件，保护 /dashboard 路由
│
├── src/
│   ├── lib/
│   │   └── theossindex/                   # [Package 1] 核心计算引擎
│   │       ├── engine.ts                  # [NEW] SSC + The OSS Index™ 计算（canonical 公式，不可修改）
│   │       ├── validation.ts              # [NEW] 输入验证（存在性、数值类型、0-100 范围）
│   │       ├── risk-engine.ts             # [NEW] 风险区间判定（5 级：Structural Advantage → Structural Instability）
│   │       ├── trend-engine.ts            # [NEW] 趋势分析（ΔThe OSS Index™ / ΔTime，Yellow >8%, Red >15%）
│   │       ├── threshold-engine.ts        # [NEW] 早期预警（ER>75 AND PR>70 AND RI<55 AND A>70 → Red Alert）
│   │       ├── aggregation.ts             # [NEW] 20 指标 → ER/PR/RI/A 加权聚合（默认等权 0.2）
│   │       └── index.ts                   # [NEW] 引擎统一导出
│   │
│   ├── types/                             # [Package 2] 共享类型定义
│   │   ├── assessment.ts                  # [NEW] AssessmentInput（20 指标）, AssessmentResult
│   │   ├── variables.ts                   # [NEW] CanonicalVariables（ER/PR/RI/A）, DimensionInput
│   │   ├── results.ts                     # [NEW] EngineOutput（ssc, theossindex, risk_zone, alerts）
│   │   ├── dashboard.ts                   # [NEW] DashboardData, RadarDataPoint, TrendDataPoint
│   │   ├── reports.ts                     # [NEW] ReportConfig, ExecutiveReport, BoardReport
│   │   ├── api.ts                         # [NEW] APIRequest, APIResponse, ErrorResponse
│   │   └── index.ts                       # [NEW] 类型统一导出
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                  # [NEW] 浏览器端 Supabase Client（createBrowserClient）
│   │   │   ├── server.ts                  # [NEW] 服务端 Supabase Client（createServerClient, cookies）
│   │   │   └── middleware.ts             # [NEW] Auth session 刷新中间件
│   │   ├── stripe/
│   │   │   ├── client.ts                  # [NEW] Stripe SDK 初始化
│   │   │   ├── products.ts                # [NEW] 4 产品层级定义（Free/Professional/Team/Enterprise）
│   │   │   └── webhook.ts                # [NEW] Stripe Webhook 处理（checkout.session.completed, customer.subscription.*）
│   │   ├── agent/
│   │   │   ├── interpreter.ts             # [NEW] 结果解读引擎（基于规则模板，不修改公式）
│   │   │   ├── narrative.ts               # [NEW] Narrative Thread™ 生成（五层叙事链）
│   │   │   ├── report-generator.ts        # [NEW] Executive Summary + Board Report 生成
│   │   │   ├── governance.ts              # [NEW] 治理建议生成（基于风险区间和趋势）
│   │   │   └── index.ts                   # [NEW] Agent 统一导出
│   │   ├── pdf/
│   │   │   ├── templates/
│   │   │   │   ├── ExecutiveReport.tsx    # [NEW] 高管报告 PDF 模板（@react-pdf/renderer）
│   │   │   │   └── BoardReport.tsx        # [NEW] 董事会报告 PDF 模板
│   │   │   └── generator.ts              # [NEW] PDF 生成器（React 组件 → PDF buffer）
│   │   └── email/
│   │       └── resend.ts                 # [NEW] Resend 邮件发送（报告投递、通知）
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── theossindex/               # [Package 4] API 端点
│   │   │       ├── assessment/route.ts    # [NEW] POST — 接收 ER/PR/RI/A，验证→计算→持久化→返回结果
│   │   │       ├── dashboard/route.ts     # [NEW] GET — 返回仪表盘数据（最新评估 + 历史）
│   │   │       ├── history/route.ts       # [NEW] GET — 返回历史记录列表（不可覆写）
│   │   │       ├── report/route.ts        # [NEW] POST — 生成 PDF 报告，返回下载 URL
│   │   │       ├── benchmark/route.ts     # [NEW] GET — 返回 Benchmark 对比数据
│   │   │       ├── certification/route.ts # [NEW] POST — 提交认证申请
│   │   │       └── export/route.ts        # [NEW] GET — 数据导出（CSV/JSON）
│   │   ├── stripe/
│   │   │   └── webhook/route.ts           # [NEW] Stripe Webhook 端点
│   │   ├── auth/
│   │   │   ├── callback/route.ts          # [NEW] OAuth 回调处理
│   │   │   └── callback/page.tsx          # [NEW] 回调重定向页面
│   │   ├── (public)/
│   │   │   ├── page.tsx                   # [NEW] Landing Page（产品介绍 + CTA）
│   │   │   └── pricing/page.tsx           # [NEW] 定价页（4 层产品矩阵）
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                 # [NEW] Dashboard 布局（Navbar + Sidebar）
│   │   │   ├── dashboard/page.tsx         # [NEW] 主仪表盘（五层可视化）
│   │   │   ├── assessment/page.tsx        # [NEW] 评估输入页（20 指标表单）
│   │   │   ├── history/page.tsx           # [NEW] 历史趋势页
│   │   │   ├── benchmark/page.tsx         # [NEW] Benchmark 对比页
│   │   │   ├── reports/page.tsx           # [NEW] 报告列表 + 下载页
│   │   │   └── settings/page.tsx          # [NEW] 组织/用户设置
│   │   ├── login/page.tsx                 # [NEW] 登录页（Email/Google/Microsoft/Apple）
│   │   ├── layout.tsx                     # [NEW] 根布局（字体、metadata、 founders attribution）
│   │   └── globals.css                    # [NEW] 全局样式 + Tailwind 指令
│   │
│   ├── components/
│   │   ├── dashboard/                     # Dashboard 组件
│   │   │   ├── OSSIndexScore.tsx          # [NEW] The OSS Index™ 总分卡片（大数字 + 风险区间色）
│   │   │   ├── RadarChart.tsx             # [NEW] 四维雷达图（ER/PR/RI/A，Recharts）
│   │   │   ├── TrendCurve.tsx             # [NEW] 三年趋势曲线（Recharts LineChart）
│   │   │   ├── RecoveryTrend.tsx          # [NEW] RI 趋势线（Recovery Integrity 专属）
│   │   │   ├── RiskZoneBadge.tsx          # [NEW] 风险区间徽章（Green/Yellow/Orange/Red）
│   │   │   └── BenchmarkPosition.tsx      # [NEW] Benchmark 定位对比
│   │   ├── visualization/                 # 五层可视化组件
│   │   │   ├── StabilityTriadModel.tsx    # [NEW] Layer 1: STM™ 三力模型可视化
│   │   │   ├── DRACanvas.tsx              # [NEW] Layer 2: DRA Canvas™ 战略画布
│   │   │   ├── OSSIndexDisplay.tsx        # [NEW] Layer 3: The OSS Index™ 综合展示
│   │   │   ├── RhythmStrategyCurve.tsx    # [NEW] Layer 4: Rhythm Strategy Curve™ 节奏曲线
│   │   │   └── NarrativeThread.tsx        # [NEW] Layer 5: Narrative Thread™ 叙事时间线
│   │   ├── assessment/
│   │   │   ├── AssessmentForm.tsx         # [NEW] 20 指标输入表单（4 维 × 5 指标，滑块 0-100）
│   │   │   ├── DimensionCard.tsx          # [NEW] 单维度卡片（5 指标 + 维度分数预览）
│   │   │   └── LivePreview.tsx            # [NEW] 实时预览（输入变化即更新分数）
│   │   ├── ui/                            # [NEW] shadcn/ui 组件（button, card, dialog, table, tabs, badge, slider, etc.）
│   │   └── layout/
│   │       ├── Navbar.tsx                 # [NEW] 顶部导航栏（logo + 用户菜单）
│   │       ├── Sidebar.tsx                # [NEW] 侧边栏（Dashboard/Assessment/History/Benchmark/Reports/Settings）
│   │       └── Footer.tsx                 # [NEW] 页脚（创始人署名 + canonical 引用）
│   │
│   └── stores/
│       └── assessment-store.ts            # [NEW] Zustand store（当前评估状态、实时预览）
│
├── supabase/
│   └── migrations/                        # [Package 3] 数据库迁移
│       ├── 001_create_organizations.sql   # [NEW] theossindex_organizations（UUID, name, industry, size）
│       ├── 002_create_users.sql           # [NEW] theossindex_users（UUID, org_id, role, linked to auth.users）
│       ├── 003_create_assessments.sql     # [NEW] theossindex_assessments（UUID, org_id, ER/PR/RI/A, 20 indicators, version）
│       ├── 004_create_scores.sql          # [NEW] theossindex_scores（UUID, assessment_id, ssc, theossindex, risk_zone, alerts）
│       ├── 005_create_reports.sql         # [NEW] theossindex_reports（UUID, assessment_id, type, download_url, version）
│       ├── 006_create_history.sql         # [NEW] theossindex_history（UUID, assessment_id, snapshot, trend, immutable）
│       ├── 007_create_benchmarks.sql      # [NEW] theossindex_benchmarks（UUID, category, industry, scores）
│       ├── 008_create_certifications.sql  # [NEW] theossindex_certifications（UUID, org_id, assessment_id, status, expiry）
│       ├── 009_create_audit.sql           # [NEW] theossindex_audit（UUID, user, action, target, result, immutable）
│       ├── 010_create_subscriptions.sql   # [NEW] theossindex_subscriptions（UUID, user_id, stripe_customer_id, plan, status）
│       └── 011_rls_policies.sql           # [NEW] RLS 策略（用户只能访问自己组织的数据）
│
└── .github/
    └── workflows/
        └── deploy.yml                     # [NEW] GitHub Actions → Vercel 自动部署
```

## 关键代码结构

### 1. Canonical 变量与引擎输出类型

```typescript
// src/types/variables.ts
// 4 个 canonical 变量（不可增加、不可修改、不可重命名）
export type CanonicalVariable = 'er' | 'pr' | 'ri' | 'a';

export interface CanonicalVariables {
  er: number;  // Execution Rhythm Score, 0–100
  pr: number;  // Pressure Regulation Score, 0–100
  ri: number;  // Recovery Integrity Score, 0–100
  a: number;   // Acceleration Intensity Score, 0–100
}

// src/types/results.ts
// Engine Output Contract（继承自 dra-engine SKILL.md）
export interface EngineOutput {
  er: number;
  pr: number;
  ri: number;
  a: number;
  ssc: number;                    // Structural Stability Core
  theossindex: number;            // The OSS Index™ score (0–100)
  risk_zone: RiskZone;
  alerts: Alert[];
  timestamp: string;              // ISO 8601
}

export type RiskZone =
  | 'Structural Advantage'        // 80–100
  | 'Controlled Stability'        // 65–79
  | 'Fragile Balance'             // 50–64
  | 'Destabilization Risk'        // 35–49
  | 'Structural Instability';     // 0–34
```

### 2. 20 指标输入结构

```typescript
// src/types/assessment.ts
// 每个维度 5 个子指标（来自 dra-canonical SKILL.md Section III）
export interface DimensionIndicators {
  indicators: [number, number, number, number, number]; // 各 0–100
  weights?: [number, number, number, number, number];   // 默认 [0.2, 0.2, 0.2, 0.2, 0.2]
}

export interface AssessmentInput {
  er: DimensionIndicators;  // Initiative load density, Cross-functional sync rate, Decision cycle compression, Strategy-to-execution alignment, Initiative abandonment rate
  pr: DimensionIndicators;  // Resource elasticity, Leadership escalation, Decision bottleneck, Workload volatility, Strategic priority fluctuation
  ri: DimensionIndicators;  // Burnout risk, Recovery cycle duration, Executive turnover probability, Cognitive overload, Organizational fatigue accumulation
  a: DimensionIndicators;   // Revenue growth velocity, AI integration velocity, Initiative expansion rate, Market volatility exposure, Decision density growth rate
}

// API Response Contract（继承自 dra-api SKILL.md）
export interface AssessmentResponse {
  assessmentId: string;
  timestamp: string;
  version: 'v1';
  er: number;
  pr: number;
  ri: number;
  a: number;
  ssc: number;
  theossindex: number;
  riskZone: RiskZone;
  alerts: Alert[];
  status: 'success' | 'error';
}
```

### 3. 引擎核心计算签名

```typescript
// src/lib/theossindex/engine.ts
// 严格实现 canonical 公式，不可修改、不可简化、不可优化
export function calculateSSC(er: number, pr: number, ri: number): number;
// SSC = (ER × PR × RI)^(1/3) — 几何平均

export function calculateTheOSSIndex(ssc: number, a: number): number;
// The OSS Index™ = SSC / (1 + A/100) — 加速调整

export function calculate(variables: CanonicalVariables): EngineOutput;
// 完整计算管线：SSC → The OSS Index™ → Risk Zone → Alerts
```

## 设计风格

采用 **Premium Executive Dark** 风格——面向 CEO 与董事会的高端企业治理平台。深色 navy 背景搭配玻璃拟态（Glassmorphism）面板，青蓝色高光强调数据焦点，严格使用宪法规定的风险色系（Green/Yellow/Orange/Red）。整体气质沉稳、权威、科技感，适合董事会演示场景。

## 页面规划（6 页）

### Page 1 — Landing Page（产品落地页）

- **Hero Block**：全屏深色背景 + DRA 品牌标题 + "Structural Leadership Control System" 副标题 + CTA 按钮（"Start Free Assessment"）
- **Value Proposition Block**：3 张玻璃卡片展示核心价值（Acceleration Paradox / Stability Triad / The OSS Index™）
- **Product Matrix Block**：4 层产品对比表（Free / Professional / Team / Enterprise）
- **Footer Block**：创始人署名 + DOI 引用 + 官方域名链接

### Page 2 — Assessment Page（评估输入页）

- **Dimension Tabs Block**：4 个 Tab（ER / PR / RI / A），每个 Tab 展示 5 个子指标滑块（0–100）+ 维度说明
- **Live Preview Block**：右侧固定面板，实时显示当前 ER/PR/RI/A 分数 + The OSS Index™ 预估分数 + 风险区间色块
- **Submit Block**：底部提交按钮 + "Calculate The OSS Index™" CTA

### Page 3 — Dashboard Page（五层可视化仪表盘）

- **Score Overview Block**：顶部大卡片展示 The OSS Index™ 总分（72px 数字）+ 风险区间徽章 + 早期预警状态
- **Five-Layer Visualization Block**：可滚动/Tab 切换的五层闭环展示
- Layer 1: Stability Triad Model™（ER/PR/RI 三角形力场图）
- Layer 2: DRA Canvas™（战略画布网格）
- Layer 3: The OSS Index™（综合分数 + 四维雷达图 Recharts）
- Layer 4: Rhythm Strategy Curve™（节奏策略曲线）
- Layer 5: Narrative Thread™（叙事时间线）
- **Trend Block**：三年趋势曲线 + RI 趋势线（Recharts LineChart，双轴）
- **Benchmark Block**：行业 Benchmark 定位对比柱状图

### Page 4 — History Page（历史趋势页）

- **History List Block**：时间线列表展示所有历史评估（日期 + The OSS Index™ 分数 + 风险区间色 + Δ 变化）
- **Trend Comparison Block**：多期评估对比图表（叠加趋势线）
- **Alert History Block**：Yellow/Red Alert 历史记录

### Page 5 — Pricing Page（定价页）

- **Pricing Cards Block**：4 张定价卡片（Free €0 / Professional $55 / Team $299/mo / Enterprise Custom），玻璃拟态 + 悬浮动画
- **Feature Matrix Block**：完整功能对比表（Assessment/Dashboard/PDF/History/Benchmark/Narrative/Certification 等）
- **CTA Block**：每张卡片对应的订阅/联系按钮

### Page 6 — Reports Page（报告页）

- **Report List Block**：报告列表表格（类型 + 日期 + 状态 + 下载按钮）
- **Report Preview Block**：选中报告的预览面板（Executive Summary 摘要 + 关键指标）
- **Export Block**：PDF 下载 + 邮件投递按钮

## 交互设计

- **微动画**：卡片悬浮上浮 + 阴影加深、分数变化时数字滚动动画、风险区间色平滑过渡
- **实时反馈**：评估输入时 Live Preview 即时更新（Zustand state → React re-render）
- **响应式**：Desktop（1280px+）/ Tablet（768px）/ Mobile（375px）/ Board Presentation（1920px+ 大屏模式）
- **Board 模式**：全屏隐藏侧边栏，仅展示五层可视化 + 总分，适合投影演示