import { Helmet } from 'react-helmet-async';
import { DEFAULT_SEO_IMAGE, HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, absoluteUrl } from '../lib/seo';

type JsonLd = Record<string, unknown> | Record<string, unknown>[];

export interface SeoHeadProps {
  title?: string;
  description?: string;
  /** Path relatif (mis. `/paket/bali-3-hari`) atau URL absolut. */
  canonical?: string;
  image?: string | null;
  type?: 'website' | 'article' | 'product';
  jsonLd?: JsonLd;
  noIndex?: boolean;
}

export function SeoHead({
  title = HOME_TITLE,
  description = HOME_DESCRIPTION,
  canonical = '/',
  image,
  type = 'website',
  jsonLd,
  noIndex = false,
}: SeoHeadProps) {
  const canonicalUrl = absoluteUrl(canonical);
  const imageUrl = image ? absoluteUrl(image) : DEFAULT_SEO_IMAGE;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={title} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={title} />

      {jsonLd ? (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      ) : null}
    </Helmet>
  );
}
