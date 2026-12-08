'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Eye, EyeOff, RefreshCw, Trash2 } from 'lucide-react';
import type { PublicUserProfile } from '@/lib/auth';
import type { SavedTemplate } from '@/lib/store';
import { buildOgQueryString } from '@/lib/templates';

interface DashboardClientProps {
  initialUser: PublicUserProfile;
  initialTemplates: SavedTemplate[];
  upgraded?: boolean;
}

export function DashboardClient({
  initialUser,
  initialTemplates,
  upgraded,
}: DashboardClientProps) {
  const [user, setUser] = useState<PublicUserProfile>(initialUser);
  const [templates, setTemplates] = useState<SavedTemplate[]>(initialTemplates);
  const [showSecrets, setShowSecrets] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string>(initialTemplates[0]?.id ?? '');
  const [overrideTitle, setOverrideTitle] = useState('');
  const [overrideSubtitle, setOverrideSubtitle] = useState('');
  const [overrideBadge, setOverrideBadge] = useState('');
  const [overrideTheme, setOverrideTheme] = useState<'default' | 'dark' | 'light'>('default');
  const [signedResult, setSignedResult] = useState<{
    url: string;
    meta: { html: string; nextjs: string };
  } | null>(null);
  const [signing, setSigning] = useState(false);

  const selectedTemplate = templates.find((t) => t.id === selectedId);
  const usagePct = Math.min(
    100,
    Math.round((user.monthlyUsage / Math.max(1, user.planConfig.monthlyRenders)) * 100)
  );

  async function copyText(id: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  async function handleRotateKeys() {
    setRotating(true);
    try {
      const res = await fetch('/api/auth/rotate-secret', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setSignedResult(null);
      }
    } finally {
      setRotating(false);
    }
  }

  async function handleToggleUnsigned(tpl: SavedTemplate) {
    const res = await fetch(`/api/templates/${tpl.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ allowUnsignedPublic: !tpl.allowUnsignedPublic }),
    });
    const data = await res.json();
    if (res.ok && data.template) {
      setTemplates((prev) =>
        prev.map((item) => (item.id === tpl.id ? data.template : item))
      );
      setSignedResult(null);
    }
  }

  async function handleDeleteTemplate(id: string) {
    const res = await fetch(`/api/templates/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const remaining = templates.filter((t) => t.id !== id);
      setTemplates(remaining);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id ?? '');
        setSignedResult(null);
      }
    }
  }

  async function handleBuildSignedUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTemplate) return;
    setSigning(true);
    try {
      const res = await fetch(`/api/templates/${selectedTemplate.id}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(overrideTitle.trim() ? { title: overrideTitle.trim() } : {}),
          ...(overrideSubtitle.trim() ? { subtitle: overrideSubtitle.trim() } : {}),
          ...(overrideBadge.trim() ? { badge: overrideBadge.trim() } : {}),
          ...(overrideTheme !== 'default' ? { theme: overrideTheme } : {}),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSignedResult({ url: data.url, meta: data.meta });
      }
    } finally {
      setSigning(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {upgraded && (
        <div className="border border-ink bg-surface px-4 py-3 text-xs text-ink">
          Plan upgrade active. Watermarks are removed and your monthly API render quota is updated.
        </div>
      )}

      {/* Header & Keys */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 border border-rule bg-surface p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl font-medium text-ink">Dashboard</h1>
                <span className="border border-rule bg-mat px-2 py-0.5 font-mono text-[11px] uppercase text-ink">
                  {user.planConfig.name}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-stone">{user.email}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
              <Link
                href="/"
                className="inline-flex min-h-[40px] items-center justify-center border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink sm:min-h-0"
              >
                New template in Studio
              </Link>
              {user.plan === 'free' && (
                <Link
                  href="/pricing"
                  className="inline-flex min-h-[40px] items-center justify-center bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover sm:min-h-0"
                >
                  Upgrade plan
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-rule pt-5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-ink">Monthly dynamic API renders</span>
              <span className="font-mono text-stone">
                {user.monthlyUsage.toLocaleString()} /{' '}
                {user.planConfig.monthlyRenders.toLocaleString()}
              </span>
            </div>
            <div className="mt-2 h-2 w-full bg-mat">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] text-stone">
              <span>
                Templates: <strong className="text-ink">{templates.length}</strong>/
                {user.planConfig.maxTemplates}
              </span>
              <span>
                Watermark:{' '}
                <strong className="text-ink">
                  {user.planConfig.watermark ? 'Enabled (Free)' : 'Removed'}
                </strong>
              </span>
              <span>
                Batch ZIP:{' '}
                <strong className="text-ink">
                  {user.planConfig.csvBatch ? 'Unlocked' : 'Locked'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Keys Card */}
        <div className="min-w-0 border border-rule bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              API &amp; Signing Keys
            </h2>
            <button
              type="button"
              onClick={() => setShowSecrets((s) => !s)}
              className="inline-flex items-center gap-1 py-1 text-xs text-stone hover:text-ink"
            >
              {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showSecrets ? 'Hide' : 'Reveal'}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="text-[11px] text-muted">API Key (?key=...)</div>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate border border-rule bg-paper px-2.5 py-2 font-mono text-xs text-ink">
                  {showSecrets ? user.apiKey : `${user.apiKey.slice(0, 8)}••••••••••••`}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('apikey', user.apiKey)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center border border-rule bg-paper p-1.5 text-ink hover:border-ink"
                  title="Copy API key"
                >
                  {copiedId === 'apikey' ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <div className="text-[11px] text-muted">HMAC Signing Secret</div>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate border border-rule bg-paper px-2.5 py-2 font-mono text-xs text-ink">
                  {showSecrets ? user.signingSecret : `${user.signingSecret.slice(0, 10)}••••••••••••`}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('secret', user.signingSecret)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center border border-rule bg-paper p-1.5 text-ink hover:border-ink"
                  title="Copy signing secret"
                >
                  {copiedId === 'secret' ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={rotating}
              onClick={handleRotateKeys}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-ink disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${rotating ? 'animate-spin' : ''}`} />
              Rotate keys
            </button>
          </div>
        </div>
      </div>

      {/* Saved Templates + Dynamic URL Builder */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 border border-rule bg-surface p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-serif text-xl font-medium text-ink">Saved templates</h2>
            <span className="font-mono text-xs text-muted">{templates.length} saved</span>
          </div>

          {templates.length === 0 ? (
            <div className="border border-dashed border-rule p-8 text-center">
              <p className="text-sm text-stone">No templates saved yet.</p>
              <Link
                href="/"
                className="mt-3 inline-flex min-h-[40px] items-center bg-ink px-4 py-2 text-xs font-medium text-paper hover:opacity-90"
              >
                Create one in Studio
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {templates.map((tpl) => {
                const isSelected = tpl.id === selectedId;
                return (
                  <div
                    key={tpl.id}
                    className={`border p-3.5 transition-colors ${
                      isSelected ? 'border-ink bg-paper' : 'border-rule bg-surface hover:border-stone'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/og?${buildOgQueryString(tpl.params)}`}
                        alt={tpl.name}
                        className="h-36 w-full shrink-0 border border-rule object-cover sm:h-14 sm:w-28"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(tpl.id);
                              setSignedResult(null);
                            }}
                            className="truncate text-left text-sm font-semibold text-ink hover:text-accent"
                          >
                            {tpl.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(tpl.id)}
                            className="p-1 text-muted hover:text-accent"
                            title="Delete template"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                          <code className="border border-rule bg-surface px-1.5 py-0.5 text-ink">
                            {tpl.id}
                          </code>
                          <span>{tpl.params.template}</span>
                        </div>
                        <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-stone">
                          <input
                            type="checkbox"
                            checked={tpl.allowUnsignedPublic}
                            onChange={() => handleToggleUnsigned(tpl)}
                            className="h-4 w-4 border-rule bg-paper accent-accent"
                          />
                          Allow unsigned public overrides
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic URL Builder */}
        <div className="min-w-0 border border-rule bg-surface p-5 sm:p-6 lg:col-span-6">
          <div className="border-b border-rule pb-3">
            <h2 className="font-serif text-xl font-medium text-ink">Dynamic URL builder</h2>
            <p className="mt-1 text-xs text-stone">
              Override fields for any page to generate an HMAC-signed production URL and meta tags.
            </p>
          </div>

          {!selectedTemplate ? (
            <div className="mt-6 border border-rule bg-paper p-6 text-center text-xs text-stone">
              Select or save a template first to generate signed URLs.
            </div>
          ) : (
            <form onSubmit={handleBuildSignedUrl} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Title override <span className="text-muted">(optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={overrideTitle}
                  onChange={(e) => setOverrideTitle(e.target.value)}
                  placeholder={selectedTemplate.params.title}
                  className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Subtitle override <span className="text-muted">(optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={overrideSubtitle}
                  onChange={(e) => setOverrideSubtitle(e.target.value)}
                  placeholder={selectedTemplate.params.subtitle}
                  className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">Tag override</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={overrideBadge}
                    onChange={(e) => setOverrideBadge(e.target.value)}
                    placeholder={selectedTemplate.params.badge}
                    className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">Theme override</label>
                  <select
                    value={overrideTheme}
                    onChange={(e) =>
                      setOverrideTheme(e.target.value as 'default' | 'dark' | 'light')
                    }
                    className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
                  >
                    <option value="default">
                      Default ({selectedTemplate.params.theme})
                    </option>
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={signing}
                className="min-h-[42px] w-full bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {signing ? 'Signing URL...' : 'Generate signed API URL'}
              </button>
            </form>
          )}

          {signedResult && (
            <div className="mt-5 space-y-3 border border-rule bg-paper p-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-ink">
                  <span>Signed Image URL</span>
                  <button
                    type="button"
                    onClick={() => copyText('signedUrl', signedResult.url)}
                    className="text-accent hover:text-accent-hover"
                  >
                    {copiedId === 'signedUrl' ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
                <code className="block overflow-x-auto border border-rule bg-surface p-2 font-mono text-[11px] text-ink">
                  {signedResult.url}
                </code>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => copyText('signedHtml', signedResult.meta.html)}
                  className="min-h-[40px] flex-1 border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink sm:min-h-0"
                >
                  {copiedId === 'signedHtml' ? 'Copied HTML' : 'Copy HTML <meta>'}
                </button>
                <button
                  type="button"
                  onClick={() => copyText('signedNext', signedResult.meta.nextjs)}
                  className="min-h-[40px] flex-1 border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink sm:min-h-0"
                >
                  {copiedId === 'signedNext' ? 'Copied Next.js' : 'Copy Next.js Metadata'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
