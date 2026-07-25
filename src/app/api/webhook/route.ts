// Canonical Stripe webhook lives at /api/webhooks/stripe.
// This alias keeps the endpoint registered in the Stripe Dashboard
// (https://dual-rhythm-architecture.vercel.app/api/webhook) working.
export { POST } from '../webhooks/stripe/route';

export const runtime = 'nodejs';
