export interface CsvBatchRow {
  title: string;
  subtitle: string;
  badge: string;
  domain: string;
  author: string;
  filename: string;
}

export const SAMPLE_CSV = `title,subtitle,badge,domain,author,filename
"Programmatic SEO Playbook for SaaS","How to scale 500 high-intent landing pages without thin content.","GROWTH GUIDE","acme.dev","Maya Lin","seo-playbook"
"Zero-Downtime Postgres Migrations","Lock-free schema evolution patterns for high-traffic Node.js apps.","ENGINEERING","acme.dev","Alex Rivera","postgres-migrations"
"State of Developer Tools 2026","Benchmarks from 1,400 indie SaaS founders on stack choices and margins.","REPORT","acme.dev","Research Team","devtools-2026"
"Changelog: Signed Edge Webhooks","Verify incoming webhook payloads in <1ms with Web Crypto.","RELEASE v3.1","updates.acme.dev","Core Platform","signed-webhooks"
"Why Every Link Preview Matters","Real CTR experiments across X, LinkedIn, and Slack communities.","CASE STUDY","acme.dev","Jordan Patel","link-previews-ctr"`;

export function slugifyFilename(raw: string, fallbackIndex: number): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/\.png$/i, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${base || `card-${fallbackIndex + 1}`}.png`;
}

function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

export function parseCsvRows(
  csvText: string,
  defaults: Partial<Omit<CsvBatchRow, 'filename'>> = {},
  maxRows = 100
): CsvBatchRow[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const headers = matrix[0].map((h) => h.trim().toLowerCase());
  const idx = {
    title: headers.indexOf('title'),
    subtitle: headers.indexOf('subtitle'),
    badge: headers.indexOf('badge'),
    domain: headers.indexOf('domain'),
    author: headers.indexOf('author'),
    filename: headers.indexOf('filename'),
  };

  const results: CsvBatchRow[] = [];
  const usedFilenames = new Set<string>();

  for (let i = 1; i < matrix.length && results.length < maxRows; i += 1) {
    const cols = matrix[i];
    const rawTitle = (idx.title >= 0 ? cols[idx.title] : cols[0])?.trim() ?? '';
    if (!rawTitle) continue;

    const title = rawTitle.slice(0, 120);
    const subtitle =
      (idx.subtitle >= 0 ? cols[idx.subtitle] : undefined)?.trim().slice(0, 220) ??
      defaults.subtitle ??
      '';
    const badge =
      (idx.badge >= 0 ? cols[idx.badge] : undefined)?.trim().slice(0, 40) ??
      defaults.badge ??
      '';
    const domain =
      (idx.domain >= 0 ? cols[idx.domain] : undefined)?.trim().slice(0, 60) ??
      defaults.domain ??
      '';
    const author =
      (idx.author >= 0 ? cols[idx.author] : undefined)?.trim().slice(0, 50) ??
      defaults.author ??
      '';

    const rawFile =
      (idx.filename >= 0 ? cols[idx.filename] : undefined)?.trim() || title;
    let filename = slugifyFilename(rawFile, results.length);
    if (usedFilenames.has(filename)) {
      filename = filename.replace(/\.png$/, `-${results.length + 1}.png`);
    }
    usedFilenames.add(filename);

    results.push({ title, subtitle, badge, domain, author, filename });
  }

  return results;
}
