

03_TECHNOLOGY_STACK.md
（技术栈）

Technology choices implement the canonical architecture.

The technology stack may evolve over time.

The canonical constitutional layer remains the sole source of truth.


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