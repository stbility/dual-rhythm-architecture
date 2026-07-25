'use client';

import { useState } from 'react';

export function CheckoutButton({ plan, children, className = 'btn-primary w-full' }: { plan: 'professional' | 'team'; children: React.ReactNode; className?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function checkout() {
    setLoading(true);
    setError(null);
    const response = await fetch('/api/billing/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ plan }) });
    if (response.status === 401) {
      window.location.href = `/login?redirect=${encodeURIComponent('/products')}`;
      return;
    }
    const body = await response.json();
    if (!response.ok || !body.url) {
      setError(body.message ?? 'Checkout could not be started.');
      setLoading(false);
      return;
    }
    window.location.href = body.url;
  }
  return <div><button type="button" onClick={checkout} disabled={loading} className={className}>{loading ? 'Opening secure checkout...' : children}</button>{error && <p className="mt-2 text-xs text-risk-red">{error}</p>}</div>;
}

export function PortalButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function openPortal() {
    setLoading(true);
    const response = await fetch('/api/billing/portal', { method: 'POST' });
    const body = await response.json();
    if (!response.ok || !body.url) {
      setError(body.message ?? 'Billing portal could not be opened.');
      setLoading(false);
      return;
    }
    window.location.href = body.url;
  }
  return <div><button type="button" onClick={openPortal} disabled={loading} className="btn-ghost">{loading ? 'Opening...' : 'Manage billing'}</button>{error && <p className="mt-2 text-xs text-risk-red">{error}</p>}</div>;
}

export function RestorePurchaseButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  async function restore() {
    setLoading(true);
    setMessage(null);
    setFailed(false);
    try {
      const response = await fetch('/api/billing/reconcile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({}) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? 'No completed payment could be restored.');
      const granted = Array.isArray(body.results) ? body.results.filter((result: { status?: string }) => result.status === 'granted').length : body.status === 'granted' ? 1 : 0;
      setMessage(granted > 0 ? 'Purchase restored. Your entitlement is now active.' : 'Your payments were already fully provisioned.');
      window.location.reload();
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : 'No completed payment could be restored.');
    } finally {
      setLoading(false);
    }
  }
  return <div><button type="button" onClick={restore} disabled={loading} className="btn-ghost">{loading ? 'Restoring...' : 'Restore purchase'}</button>{message && <p className={`mt-2 text-xs ${failed ? 'text-risk-red' : 'text-emerald-300'}`}>{message}</p>}</div>;
}
