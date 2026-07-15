
02_DEVELOPMENT_ROADMAP.md
（9个开发阶段）


整个开发顺序（最终版）


Phase 1 — Core System

1.
lib/theossindex
(Core Calculation Engine)

↓

2.
types
(Shared Types)

↓

3.
Supabase Database
(PostgreSQL · Schema · RLS · Storage)

↓

4.
API
(All Business APIs)

↓

5.
Dashboard
(Five-Layer Visualization)

↓

6.
AI Agent
(Interpretation · Narrative Thread)

────────────────────

Phase 2 — Commercial Layer

7.
Authentication
(Supabase Auth)

↓

8.
Subscription & Billing
(Stripe)

────────────────────

Phase 3 — Production

9.
Deployment

GitHub

↓

Vercel

↓

Production





Packages shall be implemented sequentially.

Do not skip unfinished packages.

Do not start a dependent package before its prerequisite package has been completed and verified.

If a package is interrupted, resume from the last completed package.

Do not change the implementation order unless explicitly instructed by the project owner.





