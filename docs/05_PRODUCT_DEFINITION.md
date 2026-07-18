# Dual-Rhythm Architecture™ Product Definition Specification

Status: Production Version  
Version: 3.0.0
Founder approval: 2026-07-18
Authority source: `skills/dra-canonical/SKILL.md`

## Purpose

This document defines the approved commercial products for the production MVP. Pricing, entitlements, APIs, reports, billing, and UI must inherit from it. The only engineering namespace for the index is `TheOSSIndex`.

## Approved MVP products

### Quick Score

- Price: free.
- Access: authenticated users receive exactly one 20-indicator assessment.
- Deliverable: simplified The OSS Index™ result and risk zone from one complete 20-indicator assessment.
- Exclusions: no PDF and no user-facing history.

### CEO Diagnostic

- Price: USD $299, one-time Stripe payment.
- Access: one complete assessment.
- Deliverables: complete point-in-time diagnostic, private PDF report, and email delivery from one Runtime snapshot.
- Exclusions: no continuing history or alert subscription.

### Quarterly Track

- Price: USD $699 every three months through Stripe.
- Access: unlimited assessments while the database entitlement is active.
- Deliverables: history, trend monitoring, Yellow/Red Alert subscription, and PDF reports.
- Cancellation, expiry, or payment failure preserves records but blocks new protected resources. Successful recovery restores access.

### Enterprise Platform

- Price: USD $2,500 per month after a completed Contact Sales agreement.
- Commercial action: Contact Sales; self-service purchase is prohibited.
- Enterprise availability is determined by agreement and must not imply unavailable MVP capabilities.
- Certification, SSO, private deployment, Partner License, and automated prediction are outside the MVP and must not be promised as available.

## Product invariants

- Entitlements are enforced on the server; hidden UI controls are not authorization.
- Canvas accepts raw measurement responses. TheOSSIndex accepts only ER, PR, RI, and A.
- Dashboard, PDF, email, history, Strategy, and Narrative consume the same versioned Runtime snapshot.
- External generative AI is not used in the MVP interpretation system.
- The physics principle explains why the architecture exists and is never executed as a software formula.
- The sole calculation algorithm is the canonical TheOSSIndex formula.

## Version rule

This v3.0.0 specification supersedes the v2 commercial hierarchy for MVP implementation. The stable engineering tiers remain `free`, `professional`, `team`, and `enterprise`; they map respectively to Quick Score, CEO Diagnostic, Quarterly Track, and Enterprise Platform. Canonical v1.0.0, canonical variable meanings, the formula, IDs, and the `TheOSSIndex` namespace remain unchanged.
