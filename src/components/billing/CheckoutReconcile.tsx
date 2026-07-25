'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type ReconcileState = 'pending' | 'working' | 'success' | 'error';

/**
 * Confirms entitlement activation after the buyer returns from Stripe Checkout.
 * Calls the server-side reconciliation endpoint, which verifies the session with
 * Stripe and grants the entitlement even if the webhook was never delivered.
 */
export function CheckoutReconcile() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const checkout = searchParams.get('checkout');
  const sessionId = searchParams.get('session_id');
  const [state, setState] = useState<ReconcileState>('pending');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (checkout !== 'success' || !sessionId || state !== 'pending') return;
    reconcile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkout, sessionId, state]);

  async function reconcile() {
    setState('working');
    setMessage(null);
    try {
      const response = await fetch('/api/billing/reconcile', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? 'Entitlement could not be confirmed yet.');
      setState('success');
      setMessage(
        body.status === 'granted'
          ? 'Payment confirmed. Your entitlement is now active.'
          : 'Payment confirmed. Your entitlement was already active.',
      );
      router.refresh();
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'Entitlement could not be confirmed yet.');
    }
  }

  if (checkout !== 'success') return null;

  return (
    <div className={`rounded-xl border p-5 text-sm ${state === 'error' ? 'border-red-400/40 bg-red-400/5 text-red-100' : 'border-emerald-400/30 bg-emerald-400/5 text-emerald-100'}`}>
      <p className="font-semibold">
        {state === 'success' ? 'Subscription activated' : state === 'error' ? 'Activation pending' : 'Confirming your payment…'}
      </p>
      {message && <p className="mt-1 text-xs opacity-90">{message}</p>}
      {state === 'error' && (
        <button type="button" onClick={() => setState('pending')} className="mt-3 rounded-lg border border-current px-3 py-1.5 text-xs font-semibold">
          Retry confirmation
        </button>
      )}
    </div>
  );
}
