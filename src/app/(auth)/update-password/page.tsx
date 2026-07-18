"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Password update is unavailable.');
      setLoading(false);
    }
  };

  return <main className="flex min-h-screen items-center justify-center bg-bg px-4">
    <section className="glass-panel w-full max-w-md p-8">
      <h1 className="text-2xl font-bold text-fg">Set a new password</h1>
      <p className="mt-2 text-sm text-fg-muted">Your recovery session must be valid before the password can be changed.</p>
      {error && <div className="mt-4 rounded-lg border border-risk-red/20 bg-risk-red/5 px-4 py-3 text-sm text-risk-red">{error}</div>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-xs font-medium text-fg-muted">New password<input className="input-field mt-1.5" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></label>
        <label className="block text-xs font-medium text-fg-muted">Confirm new password<input className="input-field mt-1.5" type="password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" /></label>
        <button type="submit" className="btn-primary w-full" disabled={loading}>{loading ? 'Updating password...' : 'Update password'}</button>
      </form>
    </section>
  </main>;
}
