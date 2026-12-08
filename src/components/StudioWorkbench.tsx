'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Code2, Copy, Download } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  TEMPLATE_IDS,
  TEMPLATE_PRESETS,
  buildOgQueryString,
  generateMetaTags,
  type OgCardParams,
  type TemplateId,
} from '@/lib/templates';
import { OgPreviewCanvas } from './OgPreviewCanvas';

const DRAFT_STORAGE_KEY = 'ogforge_studio_draft';

export function StudioWorkbench() {
  const [params, setParams] = useState<OgCardParams>(TEMPLATE_PRESETS['saas-hero'].defaults);
  const [isPaidUser, setIsPaidUser] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [copiedType, setCopiedType] = useState<'html' | 'nextjs' | 'url' | null>(null);
  const [templateName, setTemplateName] = useState('Product Overview Card');
  const [saveState, setSaveState] = useState<{
    loading: boolean;
    error?: string;
    savedId?: string;
    signedUrl?: string;
    needsAuth?: boolean;
  }>({ loading: false });

  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as Partial<OgCardParams>;
        if (parsed && parsed.template && parsed.title) {
          setParams((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // ignore invalid draft
    }

    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (data.user) {
          setIsLoggedIn(true);
          setIsPaidUser(!data.user.planConfig?.watermark);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(params));
    } catch {
      // ignore storage quota errors
    }
  }, [params]);

  function selectPreset(id: TemplateId) {
    const preset = TEMPLATE_PRESETS[id];
    setParams(preset.defaults);
    setTemplateName(`${preset.name} Card`);
    setSaveState({ loading: false });
  }

  function updateField<K extends keyof OgCardParams>(key: K, value: OgCardParams[K]) {
    setParams((prev) => ({ ...prev, [key]: value }));
  }

  function getPreviewApiUrl(): string {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://ogforge.dev';
    return `${origin}/api/og?${buildOgQueryString(params)}`;
  }

  async function copySnippet(kind: 'html' | 'nextjs') {
    const { html, nextjs } = generateMetaTags({
      imageUrl: saveState.signedUrl || getPreviewApiUrl(),
      title: params.title,
      subtitle: params.subtitle,
      domain: params.domain,
    });
    await navigator.clipboard.writeText(kind === 'html' ? html : nextjs);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 1800);
  }

  async function handleSaveTemplate() {
    if (!isLoggedIn) {
      setSaveState({ loading: false, needsAuth: true });
      return;
    }

    setSaveState({ loading: true });
    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: templateName.trim() || TEMPLATE_PRESETS[params.template].name,
          params,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveState({ loading: false, error: data.error || 'Could not save template' });
        return;
      }

      const signRes = await fetch(`/api/templates/${data.template.id}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const signData = await signRes.json();

      setSaveState({
        loading: false,
        savedId: data.template.id,
        signedUrl: signData.url,
      });
    } catch {
      setSaveState({ loading: false, error: 'Network error while saving template' });
    }
  }

  const downloadHref = `/api/og?${buildOgQueryString(params)}&download=1`;

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Preview & Export Column — First on mobile, sticky right on desktop */}
      <div className="order-1 min-w-0 space-y-5 lg:order-2 lg:sticky lg:top-20 lg:col-span-7">
        <div className="border border-rule bg-surface p-4 sm:p-5">
          <OgPreviewCanvas params={params} watermark={!isPaidUser} />

          <div className="mt-5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <a
              href={downloadHref}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </a>

            <button
              type="button"
              onClick={() => copySnippet('html')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-rule bg-paper px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              {copiedType === 'html' ? (
                <Check className="h-4 w-4 text-accent" />
              ) : (
                <Copy className="h-4 w-4 text-stone" />
              )}
              Copy HTML &lt;meta&gt;
            </button>

            <button
              type="button"
              onClick={() => copySnippet('nextjs')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-rule bg-paper px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              {copiedType === 'nextjs' ? (
                <Check className="h-4 w-4 text-accent" />
              ) : (
                <Code2 className="h-4 w-4 text-stone" />
              )}
              Copy Next.js Metadata
            </button>
          </div>

          <div className="mt-5 border-t border-rule pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-stone">
                  Save for Dynamic URL API
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Generates a signed <code className="text-ink">/api/og?templateId=...</code> endpoint.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  maxLength={60}
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="Template name"
                  className="min-h-[40px] w-full border border-rule bg-paper px-3 py-1.5 text-base text-ink focus:border-ink focus:outline-none sm:min-h-0 sm:w-44 sm:text-xs"
                />
                <button
                  type="button"
                  disabled={saveState.loading}
                  onClick={handleSaveTemplate}
                  className="min-h-[40px] w-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60 sm:min-h-0 sm:w-auto"
                >
                  {saveState.loading ? 'Saving...' : 'Save & get URL'}
                </button>
              </div>
            </div>

            {saveState.needsAuth && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-accent-border bg-accent-wash px-3 py-2 text-xs text-ink">
                <span>
                  Draft saved in your browser. Create a free account to sign dynamic template URLs.
                </span>
                <Link
                  href="/register"
                  className="bg-ink px-2.5 py-1.5 font-medium text-paper hover:opacity-90"
                >
                  Create free account
                </Link>
              </div>
            )}

            {saveState.error && (
              <div className="mt-3 border border-accent-border bg-accent-wash px-3 py-2 text-xs text-accent">
                {saveState.error}
              </div>
            )}

            {saveState.signedUrl && (
              <div className="mt-3 space-y-2 border border-rule bg-paper p-3">
                <div className="flex items-center justify-between text-xs font-medium text-ink">
                  <span>Saved. Signed dynamic API URL:</span>
                  <Link href="/dashboard" className="underline hover:text-accent">
                    Open in Dashboard
                  </Link>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <code className="flex-1 overflow-x-auto border border-rule bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink">
                    {saveState.signedUrl}
                  </code>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(saveState.signedUrl || '');
                      setCopiedType('url');
                      setTimeout(() => setCopiedType(null), 1500);
                    }}
                    className="min-h-[36px] border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink sm:min-h-0"
                  >
                    {copiedType === 'url' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls Column */}
      <div className="order-2 min-w-0 space-y-6 border border-rule bg-surface p-4 sm:p-5 lg:order-1 lg:col-span-5">
        <div>
          <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            01 / Layout
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TEMPLATE_IDS.map((id) => {
              const preset = TEMPLATE_PRESETS[id];
              const active = params.template === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectPreset(id)}
                  className={`min-h-[54px] border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-ink bg-paper text-ink'
                      : 'border-rule bg-surface text-stone hover:border-stone hover:text-ink'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{preset.name}</span>
                    {active && <span className="h-1.5 w-1.5 shrink-0 bg-accent" />}
                  </div>
                  <div className="mt-0.5 line-clamp-1 font-mono text-[10px] text-muted">
                    {preset.defaults.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3.5 border-t border-rule pt-5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            02 / Copy
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-ink">Headline</label>
              <span className="font-mono text-[11px] text-muted">{params.title.length}/120</span>
            </div>
            <input
              type="text"
              maxLength={120}
              value={params.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-ink">Subtitle</label>
              <span className="font-mono text-[11px] text-muted">{params.subtitle.length}/220</span>
            </div>
            <textarea
              rows={2}
              maxLength={220}
              value={params.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink placeholder-muted focus:border-ink focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Eyebrow tag</label>
              <input
                type="text"
                maxLength={40}
                value={params.badge}
                onChange={(e) => updateField('badge', e.target.value)}
                className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Domain</label>
              <input
                type="text"
                maxLength={60}
                value={params.domain}
                onChange={(e) => updateField('domain', e.target.value)}
                className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink">Author / Footer</label>
              <input
                type="text"
                maxLength={50}
                value={params.author}
                onChange={(e) => updateField('author', e.target.value)}
                className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Mark</label>
              <input
                type="text"
                maxLength={4}
                value={params.logoText}
                onChange={(e) => updateField('logoText', e.target.value.toUpperCase())}
                className="w-full border border-rule bg-paper px-3 py-2 text-center font-mono text-base font-bold uppercase text-ink focus:border-ink focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-rule pt-5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            03 / Style
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Accent</label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select accent ${hex}`}
                    onClick={() => updateField('accentColor', hex)}
                    className={`h-7 w-7 border border-white/15 sm:h-6 sm:w-6 ${
                      params.accentColor === hex
                        ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface'
                        : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="text"
                  maxLength={7}
                  value={params.accentColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                      updateField('accentColor', val.toUpperCase());
                    }
                  }}
                  aria-label="Custom hex color"
                  className="ml-1 w-24 border border-rule bg-paper px-2 py-1.5 font-mono text-sm text-ink focus:border-ink focus:outline-none sm:w-20 sm:py-1 sm:text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Card Theme</label>
              <div className="inline-flex border border-rule bg-paper">
                <button
                  type="button"
                  onClick={() => updateField('theme', 'dark')}
                  className={`min-h-[36px] px-3 py-1 text-xs font-medium sm:min-h-0 ${
                    params.theme === 'dark' ? 'bg-ink text-paper' : 'text-stone hover:text-ink'
                  }`}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => updateField('theme', 'light')}
                  className={`min-h-[36px] border-l border-rule px-3 py-1 text-xs font-medium sm:min-h-0 ${
                    params.theme === 'light' ? 'bg-ink text-paper' : 'text-stone hover:text-ink'
                  }`}
                >
                  Light
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
