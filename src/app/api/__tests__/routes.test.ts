import { beforeEach, describe, expect, it } from 'vitest';
import { INDICATOR_IDS } from '@/types';
import { runtimeRepository } from '@/lib/runtime';
import { POST as postCanvas } from '../canvas/assessment/route';
import { GET as getDashboard } from '../theossindex/dashboard/route';
import { POST as postIndex } from '../theossindex/assessment/route';
import { POST as postScenario } from '../rsc/scenarios/route';
import { POST as postNarrative } from '../nt/entries/route';
import { POST as postReport } from '../theossindex/report/route';
import { POST as postCheckout } from '../billing/checkout/route';
import { POST as postStripeWebhook } from '../webhooks/stripe/route';
import { evaluateReadiness } from '@/lib/api/readiness';
import { getInjectedTestIdentity, isLocalTestIdentityEnabled } from '@/lib/api/identity';
import { updateSession } from '@/lib/supabase/middleware';
import { NextRequest } from 'next/server';

const headers = {
  'content-type': 'application/json',
  'x-dra-test-user-id': '00000000-0000-4000-8000-000000000001',
  'x-dra-test-organization-id': '00000000-0000-4000-8000-000000000002',
};

describe('API boundaries', () => {
  beforeEach(() => runtimeRepository.clear());

  it('rejects anonymous execution before invoking the engine', async () => {
    const response = await postIndex(new Request('http://localhost/api/theossindex/assessment', { method: 'POST', body: JSON.stringify({ er: 50, pr: 50, ri: 50, a: 50 }) }));
    expect(response.status).toBe(401);
  });

  it('TheOSSIndex endpoint accepts only four canonical variables', async () => {
    const response = await postIndex(new Request('http://localhost/api/theossindex/assessment', { method: 'POST', headers, body: JSON.stringify({ er: 50, pr: 50, ri: 50, a: 50, responses: {} }) }));
    expect(response.status).toBe(400);
  });

  it('returns the canonical v1 assessment response envelope without changing the engine output', async () => {
    const response = await postIndex(new Request('http://localhost/api/theossindex/assessment', { method: 'POST', headers, body: JSON.stringify({ er: 50, pr: 50, ri: 50, a: 50 }) }));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body).toMatchObject({ version: 'v1', status: 'success', er: 50, pr: 50, ri: 50, a: 50, theossindex: 33 });
    expect(body.assessmentId).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.formulaVersion).toBe('1.0.0');
  });

  it('returns the standard error contract for malformed JSON', async () => {
    const response = await postIndex(new Request('http://localhost/api/theossindex/assessment', { method: 'POST', headers, body: '{' }));
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body).toMatchObject({ status: 'error', code: 'INVALID_JSON' });
    expect(Date.parse(body.timestamp)).not.toBeNaN();
  });

  it('Canvas endpoint accepts exactly 20 raw responses and returns versioned runtime output', async () => {
    const responses = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3]));
    const response = await postCanvas(new Request('http://localhost/api/canvas/assessment', { method: 'POST', headers, body: JSON.stringify({ responses }) }));
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.versions.canonicalVersion).toBe('1.0.0');
    expect(body.measurement.raw).toEqual(responses);
  });

  it('restores the authoritative dashboard snapshot with server entitlement', async () => {
    const responses = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3]));
    const assessmentResponse = await postCanvas(new Request('http://localhost/api/canvas/assessment', { method: 'POST', headers, body: JSON.stringify({ responses }) }));
    const assessment = await assessmentResponse.json();

    const response = await getDashboard(new Request('http://localhost/api/theossindex/dashboard', { headers }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.current.assessmentId).toBe(assessment.assessmentId);
    expect(body.history).toHaveLength(1);
    expect(body.entitlement.tier).toBe('team');
    expect(body.entitlement.canUseStrategy).toBe(true);
  });

  it('creates explicit scenarios, appends narrative, and renders the persisted snapshot report', async () => {
    const responses = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3]));
    const assessmentResponse = await postCanvas(new Request('http://localhost/api/canvas/assessment', { method: 'POST', headers, body: JSON.stringify({ responses }) }));
    const assessment = await assessmentResponse.json();
    const scenarioResponse = await postScenario(new Request('http://localhost/api/rsc/scenarios', { method: 'POST', headers, body: JSON.stringify({ assessmentId: assessment.assessmentId, name: 'Coherent growth', milestones: [3, 6, 12, 24].map((horizonMonths) => ({ horizonMonths, targets: responses })) }) }));
    expect(scenarioResponse.status).toBe(201);
    expect((await scenarioResponse.json()).explicitlyScenario).toBe(true);

    const narrativeResponse = await postNarrative(new Request('http://localhost/api/nt/entries', { method: 'POST', headers, body: JSON.stringify({ assessmentId: assessment.assessmentId, category: 'execution', title: 'Monthly operating review', body: 'Document the agreed recovery window.' }) }));
    expect(narrativeResponse.status).toBe(201);

    const reportResponse = await postReport(new Request('http://localhost/api/theossindex/report', { method: 'POST', headers, body: JSON.stringify({ assessmentId: assessment.assessmentId }) }));
    expect(reportResponse.status).toBe(200);
    expect(reportResponse.headers.get('content-type')).toBe('application/pdf');
    expect(reportResponse.headers.get('x-theossindex-email-status')).toBe('skipped');
    expect(Buffer.from(await reportResponse.arrayBuffer()).subarray(0, 5).toString()).toBe('%PDF-');
  }, 15_000);

  it('rejects unsupported billing plans before contacting Stripe', async () => {
    const response = await postCheckout(new Request('http://localhost/api/billing/checkout', { method: 'POST', headers, body: JSON.stringify({ plan: 'enterprise' }) }));
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe('INVALID_PLAN');
  });

  it('rejects an unconfigured or unsigned Stripe webhook', async () => {
    const response = await postStripeWebhook(new Request('http://localhost/api/webhooks/stripe', { method: 'POST', body: '{}' }));
    expect(response.status).toBe(503);
  });

  it('keeps later-package services visible without blocking Package 4 readiness', () => {
    expect(evaluateReadiness(true, { supabase: true, stripe: false, resend: false }))
      .toEqual({ api: true, production: false });
    expect(evaluateReadiness(false, { supabase: true, stripe: true, resend: true }))
      .toEqual({ api: false, production: false });
  });

  it('never enables the browser test identity for a deployed host', () => {
    const previous = process.env.DRA_ALLOW_TEST_IDENTITY;
    process.env.DRA_ALLOW_TEST_IDENTITY = 'true';
    expect(isLocalTestIdentityEnabled('dualrhythmsystems.com')).toBe(false);
    expect(getInjectedTestIdentity(new Request('https://dualrhythmsystems.com/api/canvas/assessment'))).toBeNull();
    process.env.DRA_ALLOW_TEST_IDENTITY = previous;
  });

  it('allows the explicit local test identity through middleware only on localhost', async () => {
    const previous = process.env.DRA_ALLOW_TEST_IDENTITY;
    process.env.DRA_ALLOW_TEST_IDENTITY = 'true';
    const local = await updateSession(new NextRequest('http://localhost:3000/dashboard/analytics'));
    const deployed = await updateSession(new NextRequest('https://dualrhythmsystems.com/dashboard/analytics'));
    expect(local.headers.get('location')).toBeNull();
    expect(deployed.headers.get('location')).toContain('/login');
    process.env.DRA_ALLOW_TEST_IDENTITY = previous;
  });
});
