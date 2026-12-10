import type { TourPackageRow } from '../services/packageService';

/**
 * Domain utama situs. Override lewat `VITE_SITE_URL` saat deploy ke domain lain.
 * Nilai tanpa trailing slash supaya penggabungan path konsisten.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://haditourindonesia.vercel.app').replace(/\/+$/, '');

export const SITE_NAME = 'Hadi Trip';
export const DEFAULT_SEO_IMAGE = `${SITE_URL}/images/figma/figma-public-hero.png`;

export const HOME_TITLE = 'Hadi Trip | Paket Wisata & Tour Indonesia Terpercaya, Harga Transparan';
export const HOME_DESCRIPTION =
  'Liburan Indonesia jadi lebih mudah bersama Hadi Trip. Pilih paket tour Bali, Jogja, Labuan Bajo, Dieng, hingga Raja Ampat dengan itinerary jelas, harga transparan, dan konsultasi gratis via WhatsApp.';

export function absoluteUrl(path = ''): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}/${path.replace(/^\/+/, '')}`;
}

export function packageDetailPath(slug: string): string {
  return `/paket/${encodeURIComponent(slug)}`;
}

export function packageDetailUrl(slug: string): string {
  return absoluteUrl(packageDetailPath(slug));
}

type PricedPackage = Pick<TourPackageRow, 'price' | 'discount_price'>;

/** Harga aktif: gunakan diskon hanya jika benar-benar lebih murah dari harga normal. */
export function getActivePrice(pkg: PricedPackage): number {
  return pkg.discount_price !== null && pkg.discount_price < pkg.price ? pkg.discount_price : pkg.price;
}

type SeoPackage = Pick<
  TourPackageRow,
  'title' | 'destination' | 'duration_days' | 'summary' | 'price' | 'discount_price'
>;

export function buildPackageTitle(pkg: SeoPackage): string {
  return `${pkg.title} ${pkg.duration_days} Hari | ${pkg.destination} - ${SITE_NAME}`;
}

export function buildPackageDescription(pkg: SeoPackage): string {
  const summary = pkg.summary?.trim();
  if (summary) return summary;

  const price = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(getActivePrice(pkg));
  return `Paket tour ${pkg.destination} ${pkg.duration_days} hari bersama ${SITE_NAME}. Itinerary jelas, harga mulai Rp ${price} per orang, dan konsultasi gratis via WhatsApp.`;
}
