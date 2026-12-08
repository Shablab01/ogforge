'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed');
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error while signing in');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-10 sm:py-12">
      <div className="w-full border border-rule bg-surface p-6 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
          Account Sign In
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink">Sign in to OGForge</h1>
        <p className="mt-1 text-xs text-stone">
          Manage saved templates, HMAC signing keys, and monthly API usage.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@acme.dev"
              className="w-full border border-rule bg-paper px-3 py-2.5 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:py-2 sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
            className="min-h-[44px] w-full bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 border-t border-rule pt-4 text-center text-xs text-stone">
          Need an account?{' '}
          <Link href="/register" className="font-semibold text-ink underline hover:text-accent">
            Create free account
          </Link>
        </p>
      </div>
    </div>
  );
}
