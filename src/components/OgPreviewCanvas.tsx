'use client';

import React, { useEffect, useRef, useState } from 'react';
import { renderOgCardElement } from '@/lib/og-renderer';
import { buildOgQueryString, type OgCardParams } from '@/lib/templates';

type PreviewMode = 'canvas' | 'twitter' | 'linkedin' | 'slack';

interface OgPreviewCanvasProps {
  params: OgCardParams;
  watermark: boolean;
}

export function OgPreviewCanvas({ params, watermark }: OgPreviewCanvasProps) {
  const [mode, setMode] = useState<PreviewMode>('canvas');
  const [renderExactPng, setRenderExactPng] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) setScale(width / 1200);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);

  const pngUrl = `/api/og?${buildOgQueryString(params)}`;

  const cardSurface = (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden border border-rule bg-paper"
      style={{ aspectRatio: '1200 / 630' }}
    >
      {renderExactPng ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={pngUrl}
          alt={params.title}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          style={{
            width: 1200,
            height: 630,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
          }}
        >
          {renderOgCardElement(params, { watermark })}
        </div>
      )}
    </div>
  );

  const tabs: Array<{ id: PreviewMode; label: string }> = [
    { id: 'canvas', label: '1200x630' },
    { id: 'twitter', label: 'X' },
    { id: 'linkedin', label: 'LinkedIn' },
    { id: 'slack', label: 'Slack' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 border-b border-rule pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-4 border border-rule bg-paper sm:inline-flex sm:w-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`min-h-[38px] border-r border-rule px-2 py-1.5 text-xs font-medium transition-colors last:border-r-0 sm:px-3 ${
                mode === tab.id
                  ? 'bg-ink text-paper'
                  : 'text-stone hover:bg-mat hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-stone">
          <input
            type="checkbox"
            checked={renderExactPng}
            onChange={(e) => setRenderExactPng(e.target.checked)}
            className="h-4 w-4 border-rule bg-paper accent-accent"
          />
          Verify live PNG
        </label>
      </div>

      <div className="border border-rule bg-mat p-2.5 sm:p-4">
        {mode === 'canvas' && cardSurface}

        {mode === 'twitter' && (
          <div className="border border-rule bg-surface p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-ink font-mono text-[11px] font-bold text-paper">
                {params.logoText || 'OG'}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-ink">
                  {params.author || 'Founder'}{' '}
                  <span className="font-normal text-muted">@builder</span>
                </div>
                <div className="truncate text-xs text-stone">
                  Published a new update on {params.domain || 'ogforge.dev'}
                </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-rule">
              {cardSurface}
              <div className="border-t border-rule bg-paper px-3.5 py-2">
                <div className="truncate text-[11px] text-muted">
                  {params.domain || 'ogforge.dev'}
                </div>
                <div className="truncate text-xs font-semibold text-ink">{params.title}</div>
              </div>
            </div>
          </div>
        )}

        {mode === 'linkedin' && (
          <div className="border border-rule bg-surface p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-mat font-mono text-xs font-bold text-ink">
                {params.logoText || 'OG'}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-ink">
                  {params.author || 'Product Team'}
                </div>
                <div className="text-[11px] text-muted">1h · Public</div>
              </div>
            </div>
            <div className="overflow-hidden border border-rule bg-paper">
              {cardSurface}
              <div className="border-t border-rule px-3.5 py-2.5">
                <div className="truncate text-xs font-semibold text-ink">{params.title}</div>
                <div className="mt-0.5 truncate text-[11px] text-muted">
                  {params.domain || 'ogforge.dev'}
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === 'slack' && (
          <div className="border border-rule bg-surface p-3 sm:p-4">
            <div className="mb-2 font-mono text-[11px] text-muted">
              #product-updates · link preview
            </div>
            <div className="border-l-4 border-stone pl-3">
              <div className="truncate text-xs font-semibold text-accent">
                {params.domain || 'ogforge.dev'}
              </div>
              <div className="mt-0.5 text-xs font-bold text-ink">{params.title}</div>
              {params.subtitle && (
                <div className="mt-0.5 line-clamp-2 text-xs text-stone">{params.subtitle}</div>
              )}
              <div className="mt-2.5 max-w-md">{cardSurface}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
