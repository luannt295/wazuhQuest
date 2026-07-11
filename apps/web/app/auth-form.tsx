'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken } from './api';

type AuthResponse = { accessToken: string };

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setError('');
    try {
      const body =
        mode === 'register'
          ? {
              email: String(formData.get('email')),
              username: String(formData.get('username')),
              password: String(formData.get('password'))
            }
          : { email: String(formData.get('email')), password: String(formData.get('password')) };
      const result = await api<AuthResponse>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(body) });
      setToken(result.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={submit} className="grid w-full max-w-md gap-4 rounded-md border border-line bg-panel p-6">
      <h1 className="text-2xl font-bold text-white">{mode === 'login' ? 'Login' : 'Create account'}</h1>
      <input className="rounded-md border border-line bg-background px-3 py-3" name="email" placeholder="email" type="email" required />
      {mode === 'register' ? (
        <input className="rounded-md border border-line bg-background px-3 py-3" name="username" placeholder="username" required />
      ) : null}
      <input className="rounded-md border border-line bg-background px-3 py-3" name="password" placeholder="password" type="password" required />
      {error ? <p className="rounded-md border border-danger/60 bg-danger/10 p-3 text-sm text-rose-200">{error}</p> : null}
      <button className="rounded-md bg-accent px-4 py-3 font-semibold text-slate-950" disabled={loading}>
        {loading ? 'Working...' : mode === 'login' ? 'Login' : 'Register'}
      </button>
    </form>
  );
}
