import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Clock3, MapPin, MessageCircle, X } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SeoHead } from '../components/SeoHead';
import { PackageBookingModal } from '../components/PackageBookingModal';
import { Badge, Button, Card, buttonStyles } from '../components/ui';
import { getPackageBySlug, type ItineraryDay, type PackageFacilities, type TourPackageWithGalleries } from '../services/packageService';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { formatRupiah } from '../lib/format';
import {
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  buildPackageDescription,
  buildPackageTitle,
  getActivePrice,
  packageDetailPath,
  packageDetailUrl,
} from '../lib/seo';

export function PackageDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: settings } = usePublicSettings();
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const { data: tour, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-package-detail', slug],
    queryFn: () => getPackageBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 5,
  });

  const displayPrice = tour ? getActivePrice(tour) : 0;
  const referencePrice = tour
    ? tour.original_price != null && tour.original_price > displayPrice
      ? tour.original_price
      : tour.discount_price !== null && tour.discount_price < tour.price
        ? tour.price
        : null
    : null;
  const galleries = useMemo(
    () => [...(tour?.package_galleries ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [tour],
  );
  const photos = useMemo(
    () => [tour?.thumbnail_url, ...galleries.map((gallery) => gallery.image_url)].filter((url): url is string => Boolean(url)),
    [tour, galleries],
  );
  const itinerary = normalizeItinerary(tour?.itinerary);
  const facilities = normalizeFacilities(tour?.facilities);

  if (isLoading) {
    return (
      <>
        <SeoHead title={`Memuat Paket Wisata | ${SITE_NAME}`} canonical={packageDetailPath(slug)} noIndex />
        <DetailSkeleton />
      </>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background">
        <SeoHead title={`Detail Paket Tidak Tersedia | ${SITE_NAME}`} canonical={packageDetailPath(slug)} noIndex />
        <Navbar />
        <main className="mx-auto max-w-[1280px] px-5 py-24 md:px-8 xl:px-20">
          <Card className="mx-auto max-w-xl space-y-4">
            <h1 className="font-heading text-h3 text-foreground">Detail paket belum dapat dimuat</h1>
            <p className="text-body-m text-muted-foreground">Terjadi kendala saat mengambil data paket wisata. Silakan coba kembali.</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void refetch()}>Coba Lagi</Button>
              <Link to="/" className={buttonStyles({ variant: 'outline' })}>Kembali ke Beranda</Link>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-background">
        <SeoHead title={`Paket Wisata Tidak Ditemukan | ${SITE_NAME}`} canonical={packageDetailPath(slug)} noIndex />
        <Navbar />
        <main className="mx-auto max-w-[1280px] px-5 py-24 md:px-8 xl:px-20">
          <Card className="mx-auto max-w-xl space-y-4">
            <h1 className="font-heading text-h3 text-foreground">Paket wisata tidak ditemukan</h1>
            <p className="text-body-m text-muted-foreground">Paket yang Anda cari mungkin sudah tidak aktif atau tautannya berubah.</p>
            <Link to="/#paket-wisata" className={buttonStyles({ variant: 'primary' })}>Lihat Paket Lainnya</Link>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const canonicalPath = packageDetailPath(tour.slug);
  const canonicalUrl = packageDetailUrl(tour.slug);
  const seoTitle = buildPackageTitle(tour);
  const seoDescription = buildPackageDescription(tour);
  const seoImage = tour.thumbnail_url ? absoluteUrl(tour.thumbnail_url) : undefined;
  const whatsappUrl = getWhatsAppUrl(
    settings?.whatsapp_number,
    `Halo ${SITE_NAME}, saya tertarik dengan paket ${tour.title} (${tour.destination}, ${tour.duration_days} hari). Bisa minta informasi lebih lanjut?`,
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: seoDescription,
    url: canonicalUrl,
    image: photos.map((photo) => absoluteUrl(photo)),
    touristType: 'Wisatawan',
    duration: `P${tour.duration_days}D`,
    provider: {
      '@type': 'TravelAgency',
      name: SITE_NAME,
      url: SITE_URL,
    },
    itinerary: {
      '@type': 'ItemList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'TouristDestination',
            name: tour.destination,
          },
        },
      ],
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      price: displayPrice,
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock',
      validFrom: tour.updated_at,
    },
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background pb-24 text-foreground lg:pb-0">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonical={canonicalPath}
        image={seoImage}
        type="article"
        jsonLd={jsonLd}
      />
      <Navbar />

      <main className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 md:py-12 xl:px-20">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-body-s text-muted-foreground">
          <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate">{tour.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-subtle sm:row-span-2 sm:aspect-auto sm:min-h-[420px]">
            <img
              src={photos[0] || '/images/figma/figma-public-hero.png'}
              alt={`Paket wisata ${tour.destination}: ${tour.title}`}
              className="absolute inset-0 size-full object-cover"
              onError={(event) => { event.currentTarget.src = '/images/figma/figma-public-hero.png'; }}
            />
            {tour.is_featured ? <Badge variant="featured" className="absolute left-4 top-4">Unggulan</Badge> : null}
          </div>
          {photos.slice(1, 3).map((photo, index) => (
            <div key={`${tour.id}-detail-photo-${index}`} className="relative hidden aspect-[4/3] overflow-hidden rounded-lg border border-border bg-subtle sm:block">
              <img
                src={photo}
                alt={`${tour.title} di ${tour.destination}, foto ${index + 2}`}
                className="absolute inset-0 size-full object-cover"
                loading="lazy"
                onError={(event) => { event.currentTarget.src = '/images/figma/figma-public-hero.png'; }}
              />
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
          <div className="min-w-0 space-y-8">
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-body-s text-muted-foreground">
                <span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{tour.destination}</span>
                <span className="inline-flex items-center gap-2"><Clock3 aria-hidden="true" className="size-4 text-primary" />{tour.duration_days} hari</span>
              </div>
              <h1 className="font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-h1">{tour.title}</h1>
              {tour.summary ? <p className="max-w-prose text-body-m text-muted-foreground">{tour.summary}</p> : null}
            </section>

            {itinerary.length > 0 ? (
              <section className="space-y-4" aria-labelledby="itinerary-heading">
                <div>
                  <p className="text-caption font-semibold uppercase tracking-[0.04em] text-primary">Rencana perjalanan</p>
                  <h2 id="itinerary-heading" className="mt-1 font-heading text-h3 text-foreground">Itinerary</h2>
                </div>
                <div className="space-y-3">
                  {itinerary.map((step, index) => (
                    <Card key={`${step.day}-${index}`} padding="sm" className="flex gap-4">
                      <Badge variant="neutral" className="shrink-0">Hari {step.day}</Badge>
                      <div className="min-w-0 space-y-2">
                        <h3 className="font-heading text-label text-foreground">{step.title}</h3>
                        <ul className="space-y-2 text-body-s text-muted-foreground">
                          {step.activities.map((activity, activityIndex) => (
                            <li key={`${step.day}-activity-${activityIndex}`} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                              {activity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ) : null}

            {(facilities.include.length > 0 || facilities.exclude.length > 0) ? (
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Fasilitas paket">
                {facilities.include.length ? <FacilityList title="Sudah Termasuk" items={facilities.include} included /> : null}
                {facilities.exclude.length ? <FacilityList title="Belum Termasuk" items={facilities.exclude} /> : null}
              </section>
            ) : null}

            {galleries.length > 0 ? (
              <section className="space-y-4" aria-labelledby="package-gallery-heading">
                <h2 id="package-gallery-heading" className="font-heading text-h3 text-foreground">Galeri Perjalanan</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {galleries.map((gallery, index) => (
                    <img
                      key={gallery.id}
                      src={gallery.image_url}
                      alt={`${tour.title} di ${tour.destination}, foto ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Card padding="md" className="space-y-4">
              <div>
                <p className="text-caption text-tertiary-foreground">Harga per orang</p>
                {referencePrice != null ? <p className="text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(referencePrice)}</p> : null}
                <p className="font-body text-[28px] font-bold leading-9 text-foreground tabular-nums">{formatRupiah(displayPrice)}</p>
              </div>
              <Button className="w-full" size="lg" onClick={() => setIsBookingOpen(true)}>Pesan Sekarang</Button>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ variant: 'outline', size: 'lg', className: 'w-full' })}>
                <MessageCircle aria-hidden="true" className="size-4" />
                Tanya via WhatsApp
              </a>
              <p className="text-caption text-muted-foreground">Harga dapat menyesuaikan jumlah peserta dan tanggal keberangkatan. Tim kami siap membantu konsultasi gratis.</p>
            </Card>
          </aside>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface p-3 lg:hidden">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption text-muted-foreground">Harga per orang</p>
            <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">{formatRupiah(displayPrice)}</p>
          </div>
          <Button onClick={() => setIsBookingOpen(true)}>Pesan Sekarang</Button>
        </div>
      </div>

      <Footer />

      <PackageBookingModal
        packages={[tour]}
        selectedPackage={isBookingOpen ? tour : null}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
}

function FacilityList({ title, items, included = false }: { title: string; items: string[]; included?: boolean }) {
  return (
    <Card padding="sm">
      <h2 className="font-heading text-label text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex items-start gap-2 text-body-s text-muted-foreground">
            {included ? <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-fg" /> : <X aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger-fg" />}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 md:px-8 md:py-12 xl:px-20" aria-label="Memuat detail paket" aria-busy="true">
        <div className="h-4 w-48 animate-pulse rounded-sm bg-subtle" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="aspect-[4/3] animate-pulse rounded-lg bg-subtle sm:row-span-2 sm:aspect-auto sm:min-h-[420px]" />
          <div className="hidden aspect-[4/3] animate-pulse rounded-lg bg-subtle sm:block" />
          <div className="hidden aspect-[4/3] animate-pulse rounded-lg bg-subtle sm:block" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
          <div className="space-y-4">
            <div className="h-6 w-40 animate-pulse rounded-sm bg-subtle" />
            <div className="h-12 w-4/5 animate-pulse rounded-sm bg-subtle" />
            <div className="h-24 animate-pulse rounded-sm bg-subtle" />
            <div className="h-40 animate-pulse rounded-sm bg-subtle" />
          </div>
          <div className="h-64 animate-pulse rounded-lg bg-subtle" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

function normalizeFacilities(value: TourPackageWithGalleries['facilities'] | undefined): PackageFacilities {
  if (!value || Array.isArray(value) || typeof value !== 'object') return { include: [], exclude: [] };
  const facilities = value as { include?: unknown; exclude?: unknown };
  return {
    include: Array.isArray(facilities.include) ? facilities.include.filter((item): item is string => typeof item === 'string') : [],
    exclude: Array.isArray(facilities.exclude) ? facilities.exclude.filter((item): item is string => typeof item === 'string') : [],
  };
}

function normalizeItinerary(value: TourPackageWithGalleries['itinerary'] | undefined): ItineraryDay[] {
  if (!Array.isArray(value)) return [];
  return value.reduce<ItineraryDay[]>((days, item) => {
    if (!item || Array.isArray(item) || typeof item !== 'object') return days;
    const candidate = item as { day?: unknown; title?: unknown; activities?: unknown };
    if (typeof candidate.day !== 'number' || typeof candidate.title !== 'string' || !Array.isArray(candidate.activities)) return days;
    days.push({
      day: candidate.day,
      title: candidate.title,
      activities: candidate.activities.filter((activity): activity is string => typeof activity === 'string'),
    });
    return days;
  }, []);
}
