
04_PRODUCTION_ARCHITECTURE.md
（生产架构图）

最终版（Production Architecture）

GitHub
        ↓
Vercel
        ↓
Authentication (Supabase Auth)
        ↓
Supabase
(Database · RLS · JWT · Storage · Edge Functions)
        ↓
Email (Resend)
        ↓
Stripe
(Webhook → Vercel API → Supabase)
        ↓
Production
(Multi-Domain · Multi-Environment)


---

每一层职责


GitHub
（Source of Truth）

Vercel：
(Application Runtime)

Supabase：
(Data Platform)

Stripe：
(Billing Platform)

Resend：
(Notification Service)

Production：
(Runtime Environment)


---

1. GitHub（Source of Truth）

负责：

Canonical Repository

Version Control

Branch Strategy

Pull Request

CI Trigger


唯一代码母本。


---

2. Vercel（Application Runtime）

负责：

Next.js Runtime

自动 Deployment

Preview Environment

Environment Variables

Domain Management

API Routes

Edge Runtime


这里需要说明一点：

Vercel 不会自动生成 API，而是自动部署你在 app/api 或 pages/api 中编写的 API；环境变量和域名可以在 Vercel 中集中管理。


---

3. Authentication

Supabase Auth

负责：

Sign In

Sign Up

Session

OAuth

JWT

User Identity


不要承担业务逻辑。


---

4. Supabase

负责：

PostgreSQL

Row Level Security (RLS)

Storage

Realtime

Edge Functions（可选）

Audit Data

Report Data


数据库保持纯数据职责。


---

5. Email（Resend）

负责：

Verification Email

Login Email

Assessment Notification

Report Delivery

Subscription Notice


不要让 Email 与业务计算耦合。


---

6. Stripe

建议流程：

Stripe

↓

Webhook

↓

Vercel API

↓

Supabase

这样更符合现代 SaaS 的职责划分。

原因：

Stripe Webhook 先到 API。

API 验证 Stripe 签名。

API 更新数据库。

Runtime 根据数据库状态工作。


避免 Stripe 直接操作数据库。


---

7. Production

建议定义为：

Production

Multi-Domain

Multi-Environment

Monitoring

Logging

Backup

Recovery

例如：

Production

Staging

Preview

Development


共享同一套 Canonical Constitution。


---

最终架构图


GitHub
(Source of Truth)
        │
        ▼
Vercel
(Application Runtime)
        │
        ├──────── Authentication
        │         (Supabase Auth)
        │
        ├──────── API
        │
        ▼
Supabase
(Data Platform)
(PostgreSQL · RLS · Storage · Realtime)
        │
        ├──────── Resend
        │
        └──────── Stripe
                  │
                  ▼
             Webhook
                  │
                  ▼
             Vercel API
                  │
                  ▼
             Supabase
                  │
                  ▼
             Production
(Runtime Environment)



---


整体架构

结合前面已经完成的宪法层、Engine、Runtime、API、Data、Agent、UI、Deployment 规范，这个部署架构已经与生产级 SaaS 的职责划分一致，具有几个优点：

规范层（Canonical Constitution）独立于技术栈，未来可以更换框架而不影响系统定义。

计算层（Engine/Runtime）独立于 UI、数据库和支付，保证公式和业务逻辑只有一个来源。

基础设施层（GitHub、Vercel、Supabase、Stripe、Resend）各自职责单一，便于维护和替换。

上线流程清晰，可支持开发、预发布和生产环境，并方便回滚和持续部署。


这是一套适合持续演进的生产架构，可以支撑你后续实现企业评估、报告生成、订阅付费和多域名部署等功能。