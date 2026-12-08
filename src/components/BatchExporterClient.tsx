'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import JSZip from 'jszip';
import { Download, Upload } from 'lucide-react';
import { SAMPLE_CSV, parseCsvRows } from '@/lib/csv';
import {
  ACCENT_SWATCHES,
  TEMPLATE_IDS,
  TEMPLATE_PRESETS,
  type CardTheme,
  type TemplateId,
} from '@/lib/templates';

interface AuthState {
  loaded: boolean;
  loggedIn: boolean;
  csvBatchUnlocked: boolean;
  planName?: string;
}

export function BatchExporterClient() {
  const [template, setTemplate] = useState<TemplateId>('tech-blog');
  const [theme, setTheme] = useState<CardTheme>('dark');
  const [accentColor, setAccentColor] = useState<string>('#DC5528');
  const [csvText, setCsvText] = useState<string>(SAMPLE_CSV);
  const [auth, setAuth] = useState<AuthState>({
    loaded: false,
    loggedIn: false,
    csvBatchUnlocked: false,
  });
  const [progress, setProgress] = useState<{
    running: boolean;
    done: number;
    total: number;
    error?: string;
  }>({ running: false, done: 0, total: 0 });

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (data.user) {
          setAuth({
            loaded: true,
            loggedIn: true,
            csvBatchUnlocked: Boolean(data.user.planConfig?.csvBatch),
            planName: data.user.planConfig?.name,
          });
        } else {
          setAuth({ loaded: true, loggedIn: false, csvBatchUnlocked: false });
        }
      })
      .catch(() => setAuth({ loaded: true, loggedIn: false, csvBatchUnlocked: false }));
  }, []);

  const rows = useMemo(() => parseCsvRows(csvText, {}, 100), [csvText]);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  }

  async function handleGenerateZip() {
    if (!auth.csvBatchUnlocked || rows.length === 0) return;

    setProgress({ running: true, done: 0, total: rows.length });
    try {
      const zip = new JSZip();
      const concurrency = 4;
      let cursor = 0;

      async function worker() {
        while (cursor < rows.length) {
          const idx = cursor;
          cursor += 1;
          const row = rows[idx];

          const sp = new URLSearchParams({
            template,
            theme,
            accent: accentColor,
            title: row.title,
            subtitle: row.subtitle,
            badge: row.badge,
            domain: row.domain,
            author: row.author,
          });

          const res = await fetch(`/api/og?${sp.toString()}`);
          if (!res.ok) {
            throw new Error(`Failed rendering row ${idx + 1} (${row.filename})`);
          }
          const blob = await res.blob();
          zip.file(row.filename, blob);
          setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(concurrency, rows.length) }, () => worker())
      );

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ogforge-batch.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setProgress({ running: false, done: rows.length, total: rows.length });
    } catch (err) {
      setProgress((prev) => ({
        ...prev,
        running: false,
        error: err instanceof Error ? err.message : 'Batch ZIP export failed',
      }));
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-rule pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            Static Site &amp; Programmatic SEO Tool
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            CSV Batch PNG Exporter
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone">
            Paste a CSV or upload a file with up to 100 rows and download one ZIP archive of watermark-free 1200x630 PNGs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCsvText(SAMPLE_CSV)}
          className="min-h-[42px] w-full border border-rule bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink md:min-h-0 md:w-auto"
        >
          Load sample CSV (5 pages)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Configuration & CSV Input */}
        <div className="min-w-0 space-y-4 border border-rule bg-surface p-4 sm:p-5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Template</label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value as TemplateId)}
                className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
              >
                {TEMPLATE_IDS.map((id) => (
                  <option key={id} value={id}>
                    {TEMPLATE_PRESETS[id].name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as CardTheme)}
                className="w-full border border-rule bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Accent</label>
            <div className="flex flex-wrap gap-2">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccentColor(hex)}
                  className={`h-7 w-7 border border-white/15 sm:h-6 sm:w-6 ${
                    accentColor === hex
                      ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface'
                      : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-ink">CSV input</label>
              <label className="inline-flex cursor-pointer items-center gap-1 py-1 text-xs font-medium text-accent hover:text-accent-hover">
                <Upload className="h-3.5 w-3.5" />
                Upload .csv
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={9}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full border border-rule bg-paper p-3 font-mono text-base text-ink focus:border-ink focus:outline-none sm:text-xs"
            />
            <p className="mt-1 font-mono text-[11px] text-muted">
              Columns: title, subtitle, badge, domain, author, filename
            </p>
          </div>
        </div>

        {/* Parsed Preview & Export Gate */}
        <div className="min-w-0 space-y-4 border border-rule bg-surface p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">
                Parsed preview ({rows.length} {rows.length === 1 ? 'card' : 'cards'})
              </h2>
              <p className="text-xs text-stone">
                Outputs inside <code className="font-mono text-ink">ogforge-batch.zip</code>.
              </p>
            </div>

            {auth.loaded && auth.csvBatchUnlocked ? (
              <button
                type="button"
                disabled={progress.running || rows.length === 0}
                onClick={handleGenerateZip}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50 sm:w-auto"
              >
                <Download className="h-4 w-4" />
                {progress.running
                  ? `Rendering ${progress.done}/${progress.total}...`
                  : `Export ZIP (${rows.length})`}
              </button>
            ) : (
              <Link
                href={auth.loggedIn ? '/pricing' : '/register'}
                className="inline-flex min-h-[42px] w-full items-center justify-center bg-ink px-4 py-2 text-xs font-medium text-paper transition-opacity hover:opacity-90 sm:w-auto"
              >
                {auth.loggedIn ? 'Upgrade to export ZIP' : 'Sign up to export ZIP'}
              </Link>
            )}
          </div>

          {!auth.csvBatchUnlocked && auth.loaded && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-accent-border bg-accent-wash px-4 py-3 text-xs text-ink">
              <span>
                CSV Batch ZIP export is included with <strong>Founder Pass ($39 once)</strong> and{' '}
                <strong>Pro ($12/mo)</strong>.
              </span>
              <Link href="/pricing" className="font-semibold underline hover:text-accent">
                View plans
              </Link>
            </div>
          )}

          {progress.total > 0 && (
            <div>
              <div className="h-2 w-full bg-mat">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
                />
              </div>
              {progress.error && <p className="mt-2 text-xs text-accent">{progress.error}</p>}
            </div>
          )}

          <div className="max-h-[420px] overflow-x-auto border border-rule">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="sticky top-0 border-b border-rule bg-mat font-mono text-[11px] uppercase text-stone">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Title</th>
                  <th className="px-3 py-2.5 font-semibold">Tag</th>
                  <th className="px-3 py-2.5 font-semibold">Filename</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-muted">
                      Paste valid CSV with a header row containing title.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr key={`${row.filename}-${idx}`} className="hover:bg-paper">
                      <td className="px-3 py-2 font-mono text-muted">{idx + 1}</td>
                      <td className="max-w-[260px] truncate px-3 py-2 font-medium text-ink">
                        {row.title}
                      </td>
                      <td className="px-3 py-2 text-stone">{row.badge || '—'}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-accent">
                        {row.filename}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
