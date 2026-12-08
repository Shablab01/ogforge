import { describe, expect, it } from 'vitest';
import { SAMPLE_CSV, parseCsvRows, slugifyFilename } from './csv';

describe('csv batch parser', () => {
  it('parses SAMPLE_CSV into 5 clean rows with unique png filenames', () => {
    const rows = parseCsvRows(SAMPLE_CSV);
    expect(rows).toHaveLength(5);
    expect(rows[0]).toEqual({
      title: 'Programmatic SEO Playbook for SaaS',
      subtitle: 'How to scale 500 high-intent landing pages without thin content.',
      badge: 'GROWTH GUIDE',
      domain: 'acme.dev',
      author: 'Maya Lin',
      filename: 'seo-playbook.png',
    });
  });

  it('handles quoted commas, escaped quotes, CRLF, and duplicate filenames', () => {
    const csv = [
      'title,subtitle,filename',
      '"Hello, ""World""","Line with, comma","post"',
      '"Second Post","Subtitle two","post"',
      '"","Missing title skipped","skip"',
    ].join('\r\n');

    const rows = parseCsvRows(csv, { domain: 'example.com' });
    expect(rows).toHaveLength(2);
    expect(rows[0].title).toBe('Hello, "World"');
    expect(rows[0].subtitle).toBe('Line with, comma');
    expect(rows[0].domain).toBe('example.com');
    expect(rows[0].filename).toBe('post.png');
    expect(rows[1].filename).toBe('post-2.png');
  });

  it('slugifies unsafe filenames safely', () => {
    expect(slugifyFilename('  My Cool Page!! / 2026  ', 0)).toBe('my-cool-page-2026.png');
    expect(slugifyFilename('***', 3)).toBe('card-4.png');
  });
});
