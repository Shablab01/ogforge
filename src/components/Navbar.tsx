'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export interface NavUser {
  id: string;
  email: string;
  plan: string;
  planConfig: {
    name: string;
    watermark: boolean;
    csvBatch: boolean;
    monthlyRenders: number;
  };
  monthlyUsage: number;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) {
          setUser(data.user ?? null);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  }

  const navLinkClass = (href: string) =>
    `border-b-2 py-1 text-sm font-medium transition-colors ${
      pathname === href
        ? 'border-ink text-ink'
        : 'border-transparent text-stone hover:text-ink'
    }`;

  const mobileLinkClass = (href: string) =>
    `block border-b border-rule py-3 text-base font-medium transition-colors ${
      pathname === href ? 'text-ink' : 'text-stone hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="20" height="20" stroke="#F3F1EC" strokeWidth="1.5" />
              <rect x="4" y="4" width="6" height="6" fill="#DC5528" />
              <line x1="12" y1="6" x2="18" y2="6" stroke="#F3F1EC" strokeWidth="1.5" />
              <line x1="4" y1="14" x2="18" y2="14" stroke="#F3F1EC" strokeWidth="1.5" />
              <line x1="4" y1="17.5" x2="13" y2="17.5" stroke="#7E7B73" strokeWidth="1.2" />
            </svg>
            <span className="font-serif text-xl font-semibold tracking-tight text-ink">
              OGForge
            </span>
            <span className="hidden border border-rule bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
              1200x630
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/" className={navLinkClass('/')}>
              Studio
            </Link>
            <Link href="/batch" className={navLinkClass('/batch')}>
              Batch CSV
            </Link>
            <Link href="/pricing" className={navLinkClass('/pricing')}>
              Pricing
            </Link>
            {user && (
              <Link href="/dashboard" className={navLinkClass('/dashboard')}>
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!loaded ? (
            <div className="h-8 w-24 bg-mat" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
              >
                <span className="max-w-[150px] truncate">{user.email}</span>
                <span className="bg-mat px-1.5 py-0.5 font-mono text-[10px] uppercase text-stone">
                  {user.planConfig.name}
                </span>
              </Link>
              {user.plan === 'free' && (
                <Link
                  href="/pricing"
                  className="bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Upgrade
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-stone transition-colors hover:border-ink hover:text-ink"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 text-sm font-medium text-stone transition-colors hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
              >
                Get API key
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle (44x44px tap target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center border border-rule bg-surface text-ink md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-rule bg-surface px-4 pb-5 pt-2 md:hidden">
          <nav aria-label="Mobile navigation">
            <Link href="/" className={mobileLinkClass('/')}>
              Studio
            </Link>
            <Link href="/batch" className={mobileLinkClass('/batch')}>
              Batch CSV
            </Link>
            <Link href="/pricing" className={mobileLinkClass('/pricing')}>
              Pricing
            </Link>
            {user && (
              <Link href="/dashboard" className={mobileLinkClass('/dashboard')}>
                Dashboard
              </Link>
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5">
            {!loaded ? (
              <div className="h-11 w-full bg-mat" />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  className="flex min-h-[44px] items-center justify-between border border-rule bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
                >
                  <span className="truncate">{user.email}</span>
                  <span className="ml-2 shrink-0 bg-mat px-2 py-0.5 font-mono text-[11px] uppercase text-stone">
                    {user.planConfig.name}
                  </span>
                </Link>
                {user.plan === 'free' && (
                  <Link
                    href="/pricing"
                    className="flex min-h-[44px] items-center justify-center bg-accent px-4 py-2.5 text-sm font-medium text-white"
                  >
                    Upgrade plan
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] items-center justify-center border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-stone"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex min-h-[44px] items-center justify-center border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex min-h-[44px] items-center justify-center bg-ink px-4 py-2.5 text-sm font-medium text-paper"
                >
                  Get API key
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
