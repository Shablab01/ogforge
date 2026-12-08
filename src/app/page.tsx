import Link from 'next/link';
import { StudioWorkbench } from '@/components/StudioWorkbench';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Asymmetric Editorial Header */}
      <section className="mb-8 grid grid-cols-1 gap-6 border-b border-rule pb-8 sm:mb-10 sm:gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            Open Graph Studio &amp; Edge PNG API
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Open Graph images, rendered from a single URL.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone sm:mt-4 sm:text-base">
            Stop opening Figma every time you publish a post or release. Set up a layout once, pass query parameters, and serve cached 1200x630 PNGs directly from your meta tags.
          </p>
        </div>

        <div className="border-t border-rule pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between gap-4 border-b border-rule pb-1.5">
              <dt className="font-mono uppercase text-muted">Output</dt>
              <dd className="font-medium text-ink">1200 x 630 PNG</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-rule pb-1.5">
              <dt className="font-mono uppercase text-muted">Caching</dt>
              <dd className="font-medium text-ink">CDN s-maxage=31536000</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-mono uppercase text-muted">Runtime</dt>
              <dd className="font-medium text-ink">Zero headless browsers</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Interactive Studio */}
      <section aria-label="Interactive Open Graph Studio">
        <StudioWorkbench />
      </section>

      {/* Editorial How-It-Works Section (Asymmetric 5/7 split) */}
      <section className="mt-16 grid grid-cols-1 gap-10 border-t border-rule pt-12 sm:mt-20 sm:gap-12 sm:pt-14 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <h2 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Built for teams that publish often.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Most OG tools force you into drag-and-drop canvases or slow Puppeteer containers. OGForge keeps rendering deterministic and fast.
          </p>

          <ol className="mt-8 divide-y divide-rule border-y border-rule">
            <li className="flex gap-4 py-4">
              <span className="font-mono text-xs font-semibold text-accent">01</span>
              <div>
                <div className="text-sm font-semibold text-ink">Pick a layout, lock your brand</div>
                <p className="mt-1 text-xs leading-relaxed text-stone">
                  Choose from six typographic presets tuned for SaaS pages, changelogs, docs, and engineering blogs.
                </p>
              </div>
            </li>
            <li className="flex gap-4 py-4">
              <span className="font-mono text-xs font-semibold text-accent">02</span>
              <div>
                <div className="text-sm font-semibold text-ink">Sign URLs with HMAC-SHA256</div>
                <p className="mt-1 text-xs leading-relaxed text-stone">
                  Generate tamper-proof query signatures on your server so visitors cannot alter card text or see your API key.
                </p>
              </div>
            </li>
            <li className="flex gap-4 py-4">
              <span className="font-mono text-xs font-semibold text-accent">03</span>
              <div>
                <div className="text-sm font-semibold text-ink">Cache once at the CDN edge</div>
                <p className="mt-1 text-xs leading-relaxed text-stone">
                  Every rendered PNG ships with long-lived Cache-Control headers so repeat link unfurls on X, Slack, and LinkedIn cost nothing.
                </p>
              </div>
            </li>
          </ol>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <div className="border border-rule bg-surface text-ink">
            <div className="flex items-center justify-between border-b border-rule bg-mat px-4 py-3 sm:px-5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-stone">
                Meta Tag Integration
              </span>
              <span className="font-mono text-[11px] text-muted">HTML / Next.js</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink sm:p-5">
{`<meta property="og:image"
  content="https://ogforge.dev/api/og?templateId=tpl_84a1&title=Release+Notes&sig=9f81c2..." />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />`}
            </pre>
            <div className="flex flex-col items-start justify-between gap-3 border-t border-rule bg-mat px-4 py-4 sm:flex-row sm:items-center sm:px-5">
              <span className="text-xs text-stone">
                Start free with 50 dynamic API renders per month.
              </span>
              <Link
                href="/register"
                className="inline-flex min-h-[38px] w-full items-center justify-center bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover sm:w-auto"
              >
                Create free account
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-rule pt-8 sm:grid-cols-2">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Workflow A
              </div>
              <h3 className="mt-1.5 font-serif text-xl font-medium text-ink">
                Dynamic URL API
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone">
                Best for Next.js, Astro, Remix, and CMS-driven blogs. One template serves thousands of pages with per-URL title overrides.
              </p>
              <Link
                href="/pricing"
                className="mt-3 inline-block text-xs font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                See API quotas
              </Link>
            </div>

            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Workflow B
              </div>
              <h3 className="mt-1.5 font-serif text-xl font-medium text-ink">
                CSV Batch ZIP Export
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone">
                Best for static Markdown sites and programmatic landing pages. Paste a spreadsheet of up to 100 rows and download one ZIP.
              </p>
              <Link
                href="/batch"
                className="mt-3 inline-block text-xs font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                Open CSV Batch tool
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
