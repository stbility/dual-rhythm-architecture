# Dual-Rhythm Architecture™

Production MVP for the organizational stability operating system. The sole index engineering namespace is `TheOSSIndex`.

## Local verification

1. Copy `.env.example` to `.env.local` and provide development credentials.
2. Run `pnpm install --frozen-lockfile`.
3. Run `pnpm check`.
4. Start the application with `pnpm dev`.

The implementation authority is `docs/01_PROJECT_CONSTITUTION.md` through `docs/09_STRATEGY_NARRATIVE_CONTRACT.md` plus the eight standard skills under `skills/`.

## Deployment order

Migrations must be applied and verified before promoting the matching Vercel artifact. Stripe Test Mode acceptance precedes Live Mode. Health is exposed at `/api/health`: HTTP readiness follows the active API package and requires the official Supabase database, while the response separately reports full production readiness for Stripe and Resend.
