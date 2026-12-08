'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error while creating account');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-10 sm:py-12">
      <div className="w-full border border-rule bg-surface p-6 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
          Free API Key
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink">Create your account</h1>
        <p className="mt-1 text-xs text-stone">
          Includes 50 dynamic API renders per month and up to 3 saved templates.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full border border-rule bg-paper px-3 py-2.5 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:py-2 sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">
              Password <span className="text-muted">(min 8 characters)</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full border border-rule bg-paper px-3 py-2.5 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:py-2 sm:text-sm"
            />
          </div>

          {error && (
            <div className="border border-accent-border bg-accent-wash px-3 py-2 text-xs text-accent">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create free account'}
          </button>
        </form>

        <p className="mt-5 border-t border-rule pt-4 text-center text-xs text-stone">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-ink underline hover:text-accent">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
