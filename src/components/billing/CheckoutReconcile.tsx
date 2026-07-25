'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type ReconcileState = 'pending' | 'working' | 'success' | 'error';

/**
 * Confirms entitlement activation after the buyer returns from Stripe Checkout.
 * Calls the server-side reconciliation endpoint, which verifies the session with
 * Stripe and grants the entitlement even if the webhook was never delivered.
 *
 * Also performs a silent one-shot restore on every visit (no session id): if the
 * account has a completed payment that was never provisioned (e.g. a Payment Link
 * purchase made before login), it is claimed automatically.
 */
export function CheckoutReconcile() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const checkout = searchParams.get('checkout');
  const sessionId = searchParams.get('session_id');
  const [state, setState] = useState<ReconcileState>('pending');
  const [message, setMessage] = useState<string | null>(null);
  const [restored, setRestored] = useState<number>(0);

  useEffect(() => {
    if (checkout === 'success' && sessionId && state === 'pending') {
      reconcileSession(sessionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkout, sessionId, state]);

  useEffect(() => {
    // Silent restore: runs once per mount, only surfaces when something was granted.
    let cancelled = false;
    fetch('/api/billing/reconcile', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    })
      .then(async (response) => {
        if (!response.ok) return;
        const body = await response.json();
        const granted = Array.isArray(body.results) ? body.results.filter((result: { status?: string }) => result.status === 'granted').length : 0;
        if (!cancelled && granted > 0) {
          setRestored(granted);
          router.refresh();
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function reconcileSession(id: string) {
    setState('working');
    setMessage(null);
    try {
      const response = await fetch('/api/billing/reconcile', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: id }),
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

  return (
    <>
      {restored > 0 && (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 text-sm text-emerald-100">
          <p className="font-semibold">Purchase restored</p>
          <p className="mt-1 text-xs opacity-90">{restored} completed payment{restored > 1 ? 's were' : ' was'} found and your entitlement is now active.</p>
        </div>
      )}
      {checkout === 'success' && (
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
      )}
    </>
  );
}
