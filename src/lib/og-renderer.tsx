import React from 'react';
import { computeTitleFontSize, type OgCardParams } from './templates';

interface RenderOptions {
  watermark: boolean;
}

export function renderOgCardElement(
  params: OgCardParams,
  options: RenderOptions
): React.ReactElement {
  const isDark = params.theme === 'dark';
  const bg = isDark ? '#141413' : '#F8F7F4';
  const panelBg = isDark ? '#1D1C1A' : '#FFFFFF';
  const fg = isDark ? '#F5F4F0' : '#141413';
  const muted = isDark ? '#A8A59E' : '#57554F';
  const border = isDark ? '#2E2D29' : '#DEDAD0';
  const titleSize = computeTitleFontSize(params.title);

  const watermarkNode = options.watermark ? (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '6px 12px',
        border: `1px solid ${border}`,
        backgroundColor: panelBg,
        color: muted,
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: '0.04em',
      }}
    >
      ogforge.dev
    </div>
  ) : (
    <div style={{ display: 'flex' }} />
  );

  const logoBadge = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        backgroundColor: params.accentColor,
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: '-0.02em',
      }}
    >
      {params.logoText || 'OG'}
    </div>
  );

  if (params.template === 'minimal-quote') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '68px 80px',
          backgroundColor: bg,
          color: fg,
          borderTop: `8px solid ${params.accentColor}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {logoBadge}
            <div style={{ display: 'flex', fontSize: 21, fontWeight: 600, color: muted }}>
              {params.domain}
            </div>
          </div>
          {params.badge ? (
            <div
              style={{
                display: 'flex',
                padding: '6px 14px',
                border: `1px solid ${border}`,
                backgroundColor: panelBg,
                color: fg,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            >
              {params.badge}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            borderLeft: `5px solid ${params.accentColor}`,
            paddingLeft: 34,
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: Math.max(36, titleSize - 4),
              fontWeight: 700,
              lineHeight: 1.18,
              letterSpacing: '-0.025em',
            }}
          >
            “{params.title}”
          </div>
          {params.subtitle ? (
            <div style={{ display: 'flex', fontSize: 24, color: muted, lineHeight: 1.4 }}>
              {params.subtitle}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 20,
            borderTop: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', fontSize: 21, fontWeight: 700, color: fg }}>
            {params.author || params.domain}
          </div>
          {watermarkNode}
        </div>
      </div>
    );
  }

  if (params.template === 'changelog') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '48px 56px',
          backgroundColor: bg,
          color: fg,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            height: '100%',
            padding: '48px 54px',
            backgroundColor: panelBg,
            border: `1px solid ${border}`,
            borderTop: `6px solid ${params.accentColor}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {logoBadge}
              <div
                style={{
                  display: 'flex',
                  padding: '6px 14px',
                  border: `1px solid ${params.accentColor}`,
                  color: params.accentColor,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                {params.badge || 'CHANGELOG'}
              </div>
            </div>
            <div style={{ display: 'flex', fontSize: 20, color: muted, fontWeight: 600 }}>
              {params.domain}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                fontSize: titleSize,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
              }}
            >
              {params.title}
            </div>
            {params.subtitle ? (
              <div style={{ display: 'flex', fontSize: 25, color: muted, lineHeight: 1.38 }}>
                {params.subtitle}
              </div>
            ) : (
              <div style={{ display: 'flex' }} />
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 20,
              borderTop: `1px solid ${border}`,
            }}
          >
            <div style={{ display: 'flex', fontSize: 19, color: muted, fontWeight: 600 }}>
              {params.author || 'Release Notes'}
            </div>
            {watermarkNode}
          </div>
        </div>
      </div>
    );
  }

  if (params.template === 'docs-page') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '60px 72px',
          backgroundColor: bg,
          color: fg,
          borderLeft: `12px solid ${params.accentColor}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {logoBadge}
            <div style={{ display: 'flex', fontSize: 22, fontWeight: 700, color: fg }}>
              {params.domain}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '7px 14px',
              backgroundColor: panelBg,
              border: `1px solid ${border}`,
              color: muted,
              fontSize: 16,
              fontWeight: 700,
              fontFamily: 'monospace',
              letterSpacing: '0.04em',
            }}
          >
            {params.badge || 'DOCS'}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              fontSize: titleSize,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
            }}
          >
            {params.title}
          </div>
          {params.subtitle ? (
            <div style={{ display: 'flex', fontSize: 25, color: muted, lineHeight: 1.4 }}>
              {params.subtitle}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 20,
            borderTop: `1px solid ${border}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 18,
              fontWeight: 700,
              fontFamily: 'monospace',
              color: muted,
            }}
          >
            {params.author || 'Documentation'}
          </div>
          {watermarkNode}
        </div>
      </div>
    );
  }

  if (params.template === 'product-launch') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
          width: '100%',
          height: '100%',
          padding: '62px 84px',
          backgroundColor: bg,
          color: fg,
          borderTop: `8px solid ${params.accentColor}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '7px 18px',
            border: `1px solid ${params.accentColor}`,
            color: params.accentColor,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          {params.badge || 'ANNOUNCEMENT'}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: titleSize,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.035em',
            }}
          >
            {params.title}
          </div>
          {params.subtitle ? (
            <div style={{ display: 'flex', fontSize: 25, color: muted, lineHeight: 1.4 }}>
              {params.subtitle}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 20,
            borderTop: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {logoBadge}
            <div style={{ display: 'flex', fontSize: 21, fontWeight: 700, color: fg }}>
              {params.domain}
            </div>
          </div>
          {watermarkNode}
        </div>
      </div>
    );
  }

  if (params.template === 'tech-blog') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '64px 76px',
          backgroundColor: bg,
          color: fg,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 20,
            borderBottom: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {logoBadge}
            <div style={{ display: 'flex', fontSize: 21, fontWeight: 700, color: muted }}>
              {params.domain}
            </div>
          </div>
          {params.badge ? (
            <div
              style={{
                display: 'flex',
                padding: '6px 14px',
                backgroundColor: params.accentColor,
                color: '#FFFFFF',
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            >
              {params.badge}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              fontSize: titleSize,
              fontWeight: 800,
              lineHeight: 1.13,
              letterSpacing: '-0.03em',
            }}
          >
            {params.title}
          </div>
          {params.subtitle ? (
            <div style={{ display: 'flex', fontSize: 25, color: muted, lineHeight: 1.4 }}>
              {params.subtitle}
            </div>
          ) : (
            <div style={{ display: 'flex' }} />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 20,
            borderTop: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                width: 10,
                height: 10,
                backgroundColor: params.accentColor,
              }}
            />
            <div style={{ display: 'flex', fontSize: 20, fontWeight: 600, color: fg }}>
              {params.author || 'Editorial Team'}
            </div>
          </div>
          {watermarkNode}
        </div>
      </div>
    );
  }

  // Default: 'saas-hero' (Swiss print grid)
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '64px 76px',
        backgroundColor: bg,
        color: fg,
        borderTop: `10px solid ${params.accentColor}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {logoBadge}
          <div
            style={{
              display: 'flex',
              fontSize: 23,
              fontWeight: 700,
              color: fg,
              letterSpacing: '-0.02em',
            }}
          >
            {params.domain || 'ogforge.dev'}
          </div>
        </div>
        {params.badge ? (
          <div
            style={{
              display: 'flex',
              padding: '7px 14px',
              border: `1px solid ${border}`,
              backgroundColor: panelBg,
              color: params.accentColor,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            {params.badge}
          </div>
        ) : (
          <div style={{ display: 'flex' }} />
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 980 }}>
        <div
          style={{
            display: 'flex',
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.035em',
          }}
        >
          {params.title}
        </div>
        {params.subtitle ? (
          <div style={{ display: 'flex', fontSize: 26, color: muted, lineHeight: 1.4 }}>
            {params.subtitle}
          </div>
        ) : (
          <div style={{ display: 'flex' }} />
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 20,
          borderTop: `1px solid ${border}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 19,
            fontWeight: 600,
            color: muted,
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 10,
              height: 10,
              backgroundColor: params.accentColor,
            }}
          />
          {params.domain || 'ogforge.dev'}
        </div>
        {watermarkNode}
      </div>
    </div>
  );
}
