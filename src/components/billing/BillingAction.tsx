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
