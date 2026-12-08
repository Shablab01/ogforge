import { describe, expect, it } from 'vitest';
import {
  TEMPLATE_IDS,
  TEMPLATE_PRESETS,
  computeTitleFontSize,
  generateMetaTags,
  parseOgParams,
} from './templates';

describe('templates engine', () => {
  it('exposes all 6 curated template presets', () => {
    expect(TEMPLATE_IDS).toHaveLength(6);
    for (const id of TEMPLATE_IDS) {
      expect(TEMPLATE_PRESETS[id]).toBeDefined();
      expect(TEMPLATE_PRESETS[id].defaults.template).toBe(id);
      expect(TEMPLATE_PRESETS[id].defaults.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('clamps oversized inputs and rejects invalid hex colors safely', () => {
    const longTitle = 'A'.repeat(200);
    const longSubtitle = 'B'.repeat(400);
    const sp = new URLSearchParams({
      template: 'unknown-tpl',
      title: longTitle,
      subtitle: longSubtitle,
      accent: 'not-a-hex',
      theme: 'neon',
      logo: 'ABCDEF',
    });

    const parsed = parseOgParams(sp);
    expect(parsed.template).toBe('saas-hero');
    expect(parsed.title).toHaveLength(120);
    expect(parsed.subtitle).toHaveLength(220);
    expect(parsed.accentColor).toBe('#C8431B');
    expect(parsed.theme).toBe('dark');
    expect(parsed.logoText).toBe('ABCD');
  });

  it('accepts valid hex accent colors and normalizes uppercase', () => {
    const parsed = parseOgParams({
      template: 'tech-blog',
      accent: '#0f766e',
      theme: 'dark',
    });
    expect(parsed.template).toBe('tech-blog');
    expect(parsed.accentColor).toBe('#0F766E');
    expect(parsed.theme).toBe('dark');
  });

  it('auto-scales title font size based on character count', () => {
    expect(computeTitleFontSize('Short Headline')).toBe(64);
    expect(computeTitleFontSize('A medium length headline that spans two lines comfortably')).toBe(54);
    expect(computeTitleFontSize('A'.repeat(70))).toBe(44);
    expect(computeTitleFontSize('A'.repeat(110))).toBe(38);
  });

  it('escapes HTML and Next.js metadata snippets safely', () => {
    const { html, nextjs } = generateMetaTags({
      imageUrl: 'https://ogforge.dev/api/og?title=Hello&theme=dark',
      title: 'Ship "Fast" & <Safe>',
      subtitle: "It's live",
      domain: 'ogforge.dev',
    });

    expect(html).toContain('Ship &quot;Fast&quot; &amp; &lt;Safe&gt;');
    expect(html).toContain('https://ogforge.dev/api/og?title=Hello&amp;theme=dark');
    expect(nextjs).toContain("description: 'It\\'s live'");
  });
});
