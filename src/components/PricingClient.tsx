'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PLANS, type PlanId } from '@/lib/plans';
import type { PaidPlanId } from '@/lib/billing';

export function PricingClient({ canceled }: { canceled?: boolean }) {
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState<PlanId | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<PaidPlanId | null>(null);
  const [notice, setNotice] = useState<string>('');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (data.user) {
          setLoggedIn(true);
          setCurrentPlan(data.user.plan);
        }
      })
      .catch(() => {});
  }, []);

  async function handleCheckout(planId: PaidPlanId) {
    if (!loggedIn) {
      router.push('/register');
      return;
    }

    setNotice('');
    setLoadingPlan(planId);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setNotice(data.error || 'Checkout is currently unavailable.');
    } catch {
      setNotice('Network error while connecting to checkout.');
    } finally {
      setLoadingPlan(null);
    }
  }

  const orderedPlans: Array<{ id: PlanId; eyebrow: string }> = [
    { id: 'free', eyebrow: 'FREE' },
    { id: 'pro_monthly', eyebrow: 'PRO MONTHLY' },
    { id: 'pro_annual', eyebrow: 'PRO ANNUAL · SAVE 45%' },
    { id: 'founder_pass', eyebrow: 'FOUNDER PASS · ONE-TIME' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="max-w-2xl border-b border-rule pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Pricing</p>
        <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
          Start free. Pay when your traffic grows.
        </h1>
        <p className="mt-3 text-sm text-stone sm:text-base">
          Every plan includes all six templates and CDN-cached 1200x630 PNG rendering. Upgrade to remove the watermark, export CSV batches, and raise your monthly render quota.
        </p>
      </div>

      {canceled && (
        <div className="mt-6 border border-rule bg-surface px-4 py-3 text-xs text-stone">
          Checkout was canceled. You can pick any plan below whenever you are ready.
        </div>
      )}

      {notice && (
        <div className="mt-6 border border-accent-border bg-accent-wash px-4 py-3 text-xs text-accent">
          {notice}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 divide-y divide-rule border border-rule bg-surface md:grid-cols-2 md:divide-x lg:grid-cols-4 lg:divide-y-0">
        {orderedPlans.map(({ id, eyebrow }) => {
          const plan = PLANS[id];
          const isBest = id === 'pro_annual';
          const isCurrent = currentPlan === id;

          return (
            <div key={id} className="flex flex-col p-6">
              <div>
                <div
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                    isBest ? 'text-accent' : 'text-muted'
                  }`}
                >
                  {eyebrow}
                </div>
                <h2 className="mt-2 font-serif text-2xl font-medium text-ink">{plan.name}</h2>
                <p className="mt-1.5 min-h-[36px] text-xs leading-relaxed text-stone">
                  {plan.description}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5 border-b border-rule pb-5">
                  <span className="font-serif text-4xl font-medium tracking-tight text-ink">
                    {plan.priceLabel}
                  </span>
                  <span className="text-xs text-muted">{plan.intervalLabel}</span>
                </div>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-xs text-stone">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span className="font-mono text-ink">—</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {id === 'free' ? (
                  <Link
                    href={loggedIn ? '/dashboard' : '/register'}
                    className="flex min-h-[42px] w-full items-center justify-center border border-rule bg-paper px-4 py-3 text-center text-xs font-medium text-ink transition-colors hover:border-ink"
                  >
                    {isCurrent ? 'Current plan' : loggedIn ? 'Go to Dashboard' : 'Start free'}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isCurrent || loadingPlan === id}
                    onClick={() => handleCheckout(id as PaidPlanId)}
                    className={`min-h-[42px] w-full px-4 py-3 text-xs font-medium transition-colors disabled:opacity-50 ${
                      isBest
                        ? 'bg-accent text-white hover:bg-accent-hover'
                        : 'bg-ink text-paper hover:opacity-90'
                    }`}
                  >
                    {isCurrent
                      ? 'Current plan'
                      : loadingPlan === id
                      ? 'Starting checkout...'
                      : `Choose ${plan.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Plain-English FAQ */}
      <div className="mt-14 grid grid-cols-1 gap-8 border-t border-rule pt-10 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">How are monthly API renders counted?</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-stone">
            Only requests hitting <code className="font-mono text-ink">/api/og</code> with a saved template ID count toward your quota. Because responses include long-lived CDN cache headers, repeat social unfurls hit the cache and do not increment usage.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink">What is the Founder Pass?</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-stone">
            A one-time $39 payment capped at the first 50 buyers. It permanently removes the watermark in the Studio and CSV Batch exporter and includes 1,000 dynamic API renders per month.
          </p>
        </div>
      </div>
    </div>
  );
}
