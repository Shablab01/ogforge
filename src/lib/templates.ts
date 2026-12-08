import { z } from 'zod';

export const TEMPLATE_IDS = [
  'saas-hero',
  'tech-blog',
  'changelog',
  'product-launch',
  'minimal-quote',
  'docs-page',
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type CardTheme = 'dark' | 'light';

export const OgCardParamsSchema = z.object({
  template: z.enum(TEMPLATE_IDS).default('saas-hero'),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(220),
  badge: z.string().trim().max(40),
  domain: z.string().trim().max(60),
  author: z.string().trim().max(50),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  theme: z.enum(['dark', 'light']).default('dark'),
  logoText: z.string().trim().max(4),
});

export type OgCardParams = z.infer<typeof OgCardParamsSchema>;

export interface TemplatePreset {
  id: TemplateId;
  name: string;
  description: string;
  defaults: OgCardParams;
}

export const TEMPLATE_PRESETS: Record<TemplateId, TemplatePreset> = {
  'saas-hero': {
    id: 'saas-hero',
    name: 'Product Overview',
    description: 'Clean Swiss-grid card with headline, short summary, and domain mark.',
    defaults: {
      template: 'saas-hero',
      title: 'Open Graph images from one URL',
      subtitle:
        'Design a layout once, pass query parameters, and serve cached 1200x630 PNGs directly from your meta tags.',
      badge: 'OGFORGE',
      domain: 'ogforge.dev',
      author: 'OGForge',
      accentColor: '#C8431B',
      theme: 'dark',
      logoText: 'OG',
    },
  },
  'tech-blog': {
    id: 'tech-blog',
    name: 'Engineering Post',
    description: 'Editorial layout with section tag, ruled divider, and author byline.',
    defaults: {
      template: 'tech-blog',
      title: 'Why we dropped Puppeteer for Open Graph cards',
      subtitle:
        'Moving to deterministic SVG-to-PNG rendering cut cold renders to 40ms and ended worker crashes.',
      badge: 'ENGINEERING',
      domain: 'engineering.acme.dev',
      author: 'Maya Lin, Staff Engineer',
      accentColor: '#0F766E',
      theme: 'light',
      logoText: 'EB',
    },
  },
  changelog: {
    id: 'changelog',
    name: 'Changelog',
    description: 'Framed release card for product updates and version notes.',
    defaults: {
      template: 'changelog',
      title: 'Release 2.4: Signed URLs and CSV batch export',
      subtitle:
        'Lock dynamic query overrides with HMAC signatures and export 100 static cards in one ZIP.',
      badge: 'RELEASE 2.4',
      domain: 'updates.ogforge.dev',
      author: 'Release Notes',
      accentColor: '#1D4ED8',
      theme: 'dark',
      logoText: 'CL',
    },
  },
  'product-launch': {
    id: 'product-launch',
    name: 'Announcement',
    description: 'Centered headline banner for major releases and launch posts.',
    defaults: {
      template: 'product-launch',
      title: 'OGForge 2.0 is live',
      subtitle:
        'Predictable social previews for Next.js, Astro, and static documentation sites.',
      badge: 'NEW VERSION',
      domain: 'ogforge.dev/launch',
      author: 'Alex Rivera',
      accentColor: '#B45309',
      theme: 'dark',
      logoText: 'OG',
    },
  },
  'minimal-quote': {
    id: 'minimal-quote',
    name: 'Editorial Note',
    description: 'Left-ruled typographic card for founder essays and short notes.',
    defaults: {
      template: 'minimal-quote',
      title: 'Every shared link is a billboard. Stop leaving it blank.',
      subtitle: 'Clean social cards earn clicks before anyone reads the headline.',
      badge: 'NOTE',
      domain: 'notes.founder.io',
      author: 'Jordan Patel',
      accentColor: '#C8431B',
      theme: 'light',
      logoText: 'JP',
    },
  },
  'docs-page': {
    id: 'docs-page',
    name: 'Docs Reference',
    description: 'Technical documentation card with breadcrumb tag and monospace footer.',
    defaults: {
      template: 'docs-page',
      title: 'Signing dynamic card URLs with HMAC-SHA256',
      subtitle:
        'Keep your signing secret on the server while serving public meta tags safely.',
      badge: 'DOCS / API',
      domain: 'docs.ogforge.dev',
      author: 'API v1',
      accentColor: '#374151',
      theme: 'light',
      logoText: 'DX',
    },
  },
};

export const ACCENT_SWATCHES = [
  '#C8431B',
  '#141413',
  '#1D4ED8',
  '#0F766E',
  '#B45309',
  '#7C2D12',
  '#374151',
  '#065F46',
] as const;

function sanitizeString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function isValidHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.trim());
}

export function parseOgParams(
  input: URLSearchParams | Record<string, string | undefined | null>,
  baseDefaults?: Partial<OgCardParams>
): OgCardParams {
  const get = (key: string): string | undefined => {
    if (input instanceof URLSearchParams) {
      const v = input.get(key);
      return v === null ? undefined : v;
    }
    const v = input[key];
    return v === null ? undefined : v;
  };

  const rawTemplate = get('template') ?? baseDefaults?.template;
  const template: TemplateId =
    rawTemplate && (TEMPLATE_IDS as readonly string[]).includes(rawTemplate)
      ? (rawTemplate as TemplateId)
      : 'saas-hero';

  const preset = TEMPLATE_PRESETS[template].defaults;
  const mergedDefaults: OgCardParams = {
    ...preset,
    ...baseDefaults,
    template,
  };

  const rawAccent = get('accent') ?? get('accentColor');
  const accentColor = isValidHex(rawAccent)
    ? rawAccent.trim().toUpperCase()
    : mergedDefaults.accentColor;

  const rawTheme = get('theme');
  const theme: CardTheme =
    rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : mergedDefaults.theme;

  const title = sanitizeString(get('title'), 120) ?? mergedDefaults.title;
  const rawSubtitle = get('subtitle');
  const subtitle =
    rawSubtitle !== undefined
      ? rawSubtitle.trim().slice(0, 220)
      : mergedDefaults.subtitle;

  const rawBadge = get('badge');
  const badge =
    rawBadge !== undefined ? rawBadge.trim().slice(0, 40) : mergedDefaults.badge;

  const rawDomain = get('domain');
  const domain =
    rawDomain !== undefined ? rawDomain.trim().slice(0, 60) : mergedDefaults.domain;

  const rawAuthor = get('author');
  const author =
    rawAuthor !== undefined ? rawAuthor.trim().slice(0, 50) : mergedDefaults.author;

  const rawLogo = get('logo') ?? get('logoText');
  const logoText =
    rawLogo !== undefined
      ? rawLogo.trim().slice(0, 4).toUpperCase()
      : mergedDefaults.logoText;

  return {
    template,
    title,
    subtitle,
    badge,
    domain,
    author,
    accentColor,
    theme,
    logoText,
  };
}

export function computeTitleFontSize(title: string): number {
  const len = title.trim().length;
  if (len <= 34) return 64;
  if (len <= 58) return 54;
  if (len <= 85) return 44;
  return 38;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeSingleQuotedJs(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' ');
}

export function buildOgQueryString(params: OgCardParams): string {
  const sp = new URLSearchParams();
  sp.set('template', params.template);
  sp.set('title', params.title);
  if (params.subtitle) sp.set('subtitle', params.subtitle);
  if (params.badge) sp.set('badge', params.badge);
  if (params.domain) sp.set('domain', params.domain);
  if (params.author) sp.set('author', params.author);
  sp.set('accent', params.accentColor);
  sp.set('theme', params.theme);
  if (params.logoText) sp.set('logo', params.logoText);
  return sp.toString();
}

export function generateMetaTags(opts: {
  imageUrl: string;
  title: string;
  subtitle: string;
  domain: string;
}): { html: string; nextjs: string } {
  const eUrl = escapeHtml(opts.imageUrl);
  const eTitle = escapeHtml(opts.title);
  const eDesc = escapeHtml(opts.subtitle || opts.title);
  const eDomain = escapeHtml(opts.domain || 'example.com');

  const html = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${eDomain}" />`,
    `<meta property="og:title" content="${eTitle}" />`,
    `<meta property="og:description" content="${eDesc}" />`,
    `<meta property="og:image" content="${eUrl}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${eTitle}" />`,
    `<meta name="twitter:description" content="${eDesc}" />`,
    `<meta name="twitter:image" content="${eUrl}" />`,
  ].join('\n');

  const nextjs = [
    `export const metadata = {`,
    `  title: '${escapeSingleQuotedJs(opts.title)}',`,
    `  description: '${escapeSingleQuotedJs(opts.subtitle || opts.title)}',`,
    `  openGraph: {`,
    `    title: '${escapeSingleQuotedJs(opts.title)}',`,
    `    description: '${escapeSingleQuotedJs(opts.subtitle || opts.title)}',`,
    `    images: [{ url: '${escapeSingleQuotedJs(opts.imageUrl)}', width: 1200, height: 630 }],`,
    `  },`,
    `  twitter: {`,
    `    card: 'summary_large_image',`,
    `    title: '${escapeSingleQuotedJs(opts.title)}',`,
    `    description: '${escapeSingleQuotedJs(opts.subtitle || opts.title)}',`,
    `    images: ['${escapeSingleQuotedJs(opts.imageUrl)}'],`,
    `  },`,
    `};`,
  ].join('\n');

  return { html, nextjs };
}
