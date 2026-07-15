06_ENGINEERING_GUIDELINES.md
（开发规则）


三个层级

---

第一层：工程开发顺序（Development Roadmap）

整个开发顺序（最终版）

1. lib/theossindex（核心计算引擎，先完成）


2. types（统一类型）


3. Supabase 数据库（数据结构）


4. API（所有接口）


5. Dashboard（五层引擎可视化）


6. AI Agent（解释层）


7. 登录 + 订阅 + 支付（Supabase Auth + Stripe）


8. 部署上线（GitHub → Vercel → Production）


---

Do not start a dependent package before its prerequisite package has been completed and verified.

If a package is interrupted, resume from the last completed package.

Do not change the implementation order unless explicitly instructed by the project owner.

Priority Order:

1. lib/theossindex
2. types
3. Supabase Database
4. API
5. Dashboard
6. AI Agent
7. Authentication
8. Stripe
9. Deployment

这是开发流程。


---

第二层：技术架构（Technology Stack）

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

这是技术选择。


---

第三层：系统运行架构（Production Architecture）

最后放运行架构。

GitHub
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

这是部署和运行方式。


---

SKILL.md：定义规范和边界（What）。

Development Roadmap：定义开发顺序（When）。

Technology Stack：定义使用什么技术（With What）。

Production Architecture：定义系统最终如何运行（How）。
