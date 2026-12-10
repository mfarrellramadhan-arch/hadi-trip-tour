import { createClient } from '@supabase/supabase-js';

const SITE_URL = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://haditourindonesia.vercel.app').replace(/\/+$/, '');

interface SitemapResponse {
  setHeader(name: string, value: string): void;
  status(code: number): { send(body: string): void };
}

interface TourPackageSitemapRow {
  slug: string;
  updated_at: string | null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toLastMod(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toISOString().slice(0, 10);
}

function buildSitemap(packages: TourPackageSitemapRow[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const homeLastMod = packages.reduce(
    (latest, item) => {
      const candidate = toLastMod(item.updated_at, today);
      return candidate > latest ? candidate : latest;
    },
    today,
  );

  const urls = [
    {
      loc: `${SITE_URL}/`,
      lastmod: homeLastMod,
      changefreq: 'weekly',
      priority: '1.0',
    },
    ...packages.map((item) => ({
      loc: `${SITE_URL}/paket/${encodeURIComponent(item.slug)}`,
      lastmod: toLastMod(item.updated_at, today),
      changefreq: 'weekly',
      priority: '0.8',
    })),
  ];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) =>
      [
        '  <url>',
        `    <loc>${escapeXml(url.loc)}</loc>`,
        `    <lastmod>${url.lastmod}</lastmod>`,
        `    <changefreq>${url.changefreq}</changefreq>`,
        `    <priority>${url.priority}</priority>`,
        '  </url>',
      ].join('\n'),
    ),
    '</urlset>',
  ].join('\n');
}

export default async function handler(_request: unknown, response: SitemapResponse) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    response.status(500).send('Konfigurasi Supabase belum tersedia.');
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from('tour_packages')
    .select('slug, updated_at')
    .eq('is_active', true)
    .order('updated_at', { ascending: false });

  if (error) {
    response.status(500).send(`Gagal membuat sitemap: ${error.message}`);
    return;
  }

  const xml = buildSitemap((data ?? []) as TourPackageSitemapRow[]);

  response.setHeader('Content-Type', 'application/xml; charset=utf-8');
  response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  response.status(200).send(xml);
}
