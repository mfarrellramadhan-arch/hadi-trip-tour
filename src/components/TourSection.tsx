import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Clock3, MapPin } from 'lucide-react';
import { getPublicPackages } from '../services/packageService';
import type { ItineraryDay, TourPackageWithGalleries } from '../services/packageService';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { formatRupiah } from '../lib/format';
import { packageDetailPath } from '../lib/seo';
import { Badge, Button, buttonStyles, Card, SegmentedFilter } from './ui';
import { PublicReveal } from './PublicReveal';
import { TourModal } from './TourModal';

interface TourSectionProps {
  onBookTour: (tour: TourPackageWithGalleries) => void;
  destinationFilter: string;
  durationFilter: string;
  onClearFilters: () => void;
}

const imageByDestination: Record<string, string> = {
  'Jawa Timur': '/images/figma/figma-public-hero.png',
  Bali: '/images/figma/figma-package-bali.png',
  'Labuan Bajo': '/images/figma/figma-package-komodo.png',
  'Jawa Tengah': '/images/figma/figma-package-dieng.png',
  'DI Yogyakarta': '/images/figma/figma-package-jogja.png',
  'Papua Barat Daya': '/images/figma/figma-package-raja-ampat.png',
};

export function TourSection({ onBookTour, destinationFilter, durationFilter, onClearFilters }: TourSectionProps) {
  const { data: packages = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public-packages'],
    queryFn: getPublicPackages,
  });
  const { data: settings } = usePublicSettings();
  const shuttlePackages = useMemo(() => packages.filter((item) => item.service_type === 'shuttle'), [packages]);
  const tourPackages = useMemo(() => packages.filter((item) => item.service_type !== 'shuttle'), [packages]);
  const shuttleSectionTitle = settings?.shuttle_section_title?.trim() || 'Antar Jemput Bandara & Stasiun';
  const shuttleSectionSubtitle = settings?.shuttle_section_subtitle?.trim() || 'Layanan private transfer tepat waktu dengan armada nyaman, driver berpengalaman, dan tarif flat per mobil.';
  const [selectedDestination, setSelectedDestination] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);
  const [detailPackage, setDetailPackage] = useState<TourPackageWithGalleries | null>(null);
  const destinations = useMemo(() => Array.from(new Set(tourPackages.map((item) => item.destination).filter(Boolean))).sort(), [tourPackages]);
  const activeDestination = destinationFilter || selectedDestination;
  const filteredPackages = tourPackages.filter((tour) => {
    const matchesDestination = !activeDestination || tour.destination === activeDestination;
    const matchesDuration = !durationFilter || String(tour.duration_days) === durationFilter;
    return matchesDestination && matchesDuration;
  });
  const featuredPackages = tourPackages.filter((tour) => tour.is_featured);
  const handleDestination = (destination: string) => {
    setSelectedDestination(destination);
    if (destinationFilter || durationFilter) onClearFilters();
  };

  return (
    <>
      <section id="paket-wisata" className="scroll-mt-24 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 xl:px-20">
        {isLoading || isError || featuredPackages.length > 0 ? (
          <section aria-labelledby="featured-heading" className="space-y-8 md:space-y-10">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-prose">
                <h2 id="featured-heading" className="mb-3 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">Paket Unggulan</h2>
                <p className="text-body-m text-muted-foreground">Pilihan perjalanan dengan itinerary terencana, harga jelas, dan dukungan tim yang siap membantu Anda.</p>
              </div>
              <a href="#semua-paket" className="min-h-11 self-start text-label font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:self-auto">
                Lihat semua paket
              </a>
            </div>
            {isLoading ? (
              <PackageGridSkeleton count={1} />
            ) : isError ? (
              <AsyncError onRetry={() => void refetch()} />
            ) : (
              <FeaturedShowcase packages={featuredPackages} onBook={onBookTour} onViewDetail={setDetailPackage} />
            )}
          </section>
        ) : null}

        <section id="semua-paket" aria-labelledby="all-packages-heading" className="mt-20 space-y-8 md:mt-24">
          <div>
            <h2 id="all-packages-heading" className="mb-4 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">Semua Paket Wisata</h2>
            <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
              <SegmentedFilter
                label="Filter destinasi"
                options={[{ value: '', label: 'Semua' }, ...destinations.map((destination) => ({ value: destination, label: destination }))]}
                value={activeDestination}
                onValueChange={handleDestination}
              />
            </div>
          </div>

          {isLoading ? (
            <PackageGridSkeleton count={6} />
          ) : isError ? (
            <AsyncError onRetry={() => void refetch()} />
          ) : filteredPackages.length === 0 ? (
            <Card className="border-dashed py-12 text-center">
              <h3 className="font-heading text-h4 text-foreground">Belum ada paket untuk pilihan ini</h3>
              <p className="mt-2 text-body-s text-muted-foreground">Coba destinasi atau durasi lain untuk melihat pilihan perjalanan.</p>
              <Button variant="outline" className="mt-5" onClick={() => { setSelectedDestination(''); onClearFilters(); }}>Hapus filter</Button>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredPackages.slice(0, visibleCount).map((tour, index) => (
                  <PublicReveal key={tour.id} delay={index * 75} className="h-full">
                    <PackageCard tour={tour} onBook={onBookTour} onViewDetail={setDetailPackage} />
                  </PublicReveal>
                ))}
              </div>
              {filteredPackages.length > visibleCount ? (
                <div className="flex justify-center pt-2">
                  <Button variant="outline" size="lg" onClick={() => setVisibleCount((count) => count + 6)}>Muat Lebih Banyak</Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </section>

      {shuttlePackages.length > 0 ? (
        <section id="antar-jemput" aria-labelledby="shuttle-heading" className="scroll-mt-24 border-t border-border bg-subtle/40 py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 xl:px-20">
            <ShuttleCarousel
              title={shuttleSectionTitle}
              subtitle={shuttleSectionSubtitle}
              shuttles={shuttlePackages}
              onBook={onBookTour}
              onViewDetail={setDetailPackage}
            />
          </div>
        </section>
      ) : null}

      <TourModal
        tour={detailPackage}
        isOpen={Boolean(detailPackage)}
        onClose={() => setDetailPackage(null)}
        onBookNow={(tour) => {
          setDetailPackage(null);
          onBookTour(tour);
        }}
      />
    </>
  );
}

function ShuttleCarousel({
  title,
  subtitle,
  shuttles,
  onBook,
  onViewDetail,
}: {
  title: string;
  subtitle: string;
  shuttles: TourPackageWithGalleries[];
  onBook: (tour: TourPackageWithGalleries) => void;
  onViewDetail: (tour: TourPackageWithGalleries) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: shuttles.length > 3,
  });
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;
    const updateScrollState = () => {
      setCanScroll(emblaApi.canScrollPrev() || emblaApi.canScrollNext());
    };
    updateScrollState();
    emblaApi.on('select', updateScrollState);
    emblaApi.on('reInit', updateScrollState);
    return () => {
      emblaApi.off('select', updateScrollState);
      emblaApi.off('reInit', updateScrollState);
    };
  }, [emblaApi]);

  return (
    <div className="space-y-8 md:space-y-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-prose">
          <Badge variant="default" className="mb-3">Layanan Transportasi</Badge>
          <h2 id="shuttle-heading" className="mb-3 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">
            {title}
          </h2>
          <p className="text-body-m text-muted-foreground">{subtitle}</p>
        </div>
        {shuttles.length >= 3 && canScroll ? (
          <div className="flex shrink-0 justify-end gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Rute antar jemput sebelumnya"
              onClick={() => emblaApi?.scrollPrev()}
            >
              <ChevronLeft aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Rute antar jemput berikutnya"
              onClick={() => emblaApi?.scrollNext()}
            >
              <ChevronRight aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </Button>
          </div>
        ) : null}
      </div>

      {shuttles.length === 1 ? (
        <div className="w-full">
          <PublicReveal className="h-full">
            <ShuttleCard shuttle={shuttles[0]} onBook={onBook} onViewDetail={onViewDetail} />
          </PublicReveal>
        </div>
      ) : shuttles.length === 2 ? (
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {shuttles.map((shuttle, index) => (
            <PublicReveal key={shuttle.id} delay={index * 75} className="h-full">
              <ShuttleCard shuttle={shuttle} onBook={onBook} onViewDetail={onViewDetail} />
            </PublicReveal>
          ))}
        </div>
      ) : (
        <div ref={emblaRef} className="overflow-hidden">
          <div className="-ml-6 flex items-stretch touch-pan-y">
            {shuttles.map((shuttle, index) => (
              <div
                key={shuttle.id}
                className="min-w-0 flex-[0_0_100%] pl-6 md:flex-[0_0_50%] lg:flex-[0_0_33.333333%]"
              >
                <PublicReveal delay={Math.min(index, 5) * 75} className="h-full">
                  <ShuttleCard shuttle={shuttle} onBook={onBook} onViewDetail={onViewDetail} />
                </PublicReveal>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ShuttleCard({
  shuttle,
  onBook,
  onViewDetail,
}: {
  shuttle: TourPackageWithGalleries;
  onBook: (tour: TourPackageWithGalleries) => void;
  onViewDetail: (tour: TourPackageWithGalleries) => void;
}) {
  const image = shuttle.thumbnail_url || shuttle.package_galleries?.[0]?.image_url || imageByDestination[shuttle.destination] || '/images/figma/figma-public-hero.png';
  const facilities = Array.isArray(shuttle.facilities) ? shuttle.facilities.map(String).filter(Boolean) : [];
  const promoText = shuttle.promo_label?.trim() || 'Antar Jemput';

  return (
    <Card padding="none" className="group flex h-full flex-col overflow-hidden border-border bg-surface transition-shadow duration-200 hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetail(shuttle)}
        aria-label={`Lihat detail rute ${shuttle.title}`}
        className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden bg-subtle text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <img
          src={image}
          alt={shuttle.title}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          onError={(event) => { event.currentTarget.src = '/images/figma/figma-public-hero.png'; }}
        />
        <Badge variant="default" className="pointer-events-none absolute left-4 top-4 shadow-xs">
          {promoText}
        </Badge>
      </button>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center gap-1.5 text-caption text-muted-foreground">
          <MapPin aria-hidden="true" className="w-4 h-4 shrink-0 text-primary" strokeWidth={1.75} />
          <span className="truncate">{shuttle.destination}</span>
        </div>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onViewDetail(shuttle)}
            className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="line-clamp-2 min-h-[3.25rem] font-heading text-h4 text-foreground transition-colors hover:text-primary">
              {shuttle.title}
            </h3>
          </button>
          <p className="line-clamp-2 min-h-[2.5rem] text-body-s text-muted-foreground">
            {shuttle.summary || 'Layanan antar jemput private dengan armada nyaman, driver berpengalaman, dan tarif flat per mobil.'}
          </p>
        </div>
        {facilities.length > 0 ? (
          <div className="relative my-3 py-1">
            <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pr-4">
              {facilities.map((item) => (
                <span key={item} className="inline-flex shrink-0 items-center whitespace-nowrap rounded-sm bg-subtle px-3 py-1 text-xs font-medium text-foreground">
                  {item}
                </span>
              ))}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-surface to-transparent" />
          </div>
        ) : null}
        <div className="mt-auto space-y-3 border-t border-border/60 pt-3">
          <div className="min-w-0">
            <p className="text-caption text-tertiary-foreground">Tarif flat</p>
            <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">
              <span className="whitespace-nowrap">{formatRupiah(shuttle.price)}</span>{' '}
              <span className="text-caption font-medium text-muted-foreground">/ mobil</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="h-11 w-full min-w-0 px-2 text-body-s"
              onClick={() => onViewDetail(shuttle)}
            >
              Lihat Detail
            </Button>
            <Button
              type="button"
              size="md"
              variant="primary"
              className="h-11 w-full min-w-0 px-2 text-body-s"
              onClick={() => onBook(shuttle)}
            >
              Pesan
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function FeaturedShowcase({
  packages,
  onBook,
  onViewDetail,
}: {
  packages: TourPackageWithGalleries[];
  onBook: (tour: TourPackageWithGalleries) => void;
  onViewDetail: (tour: TourPackageWithGalleries) => void;
}) {
  const autoplay = useMemo(
    () => Autoplay({
      delay: 6000,
      stopOnMouseEnter: true,
      stopOnInteraction: false,
      playOnInit: packages.length > 1,
    }),
    [packages.length],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [autoplay]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const updateSelectedIndex = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    updateSelectedIndex();
    emblaApi.on('select', updateSelectedIndex);
    return () => {
      emblaApi.off('select', updateSelectedIndex);
    };
  }, [emblaApi]);

  return (
    <div className="space-y-4">
      <div ref={emblaRef} className="overflow-hidden rounded-3xl">
        <div className="flex items-stretch touch-pan-y">
          {packages.map((tour) => (
            <div key={tour.id} className="min-w-0 flex-[0_0_100%]">
              <FeaturedBanner tour={tour} onBook={onBook} onViewDetail={onViewDetail} />
            </div>
          ))}
        </div>
      </div>
      {packages.length > 1 ? (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Pilih paket unggulan">
            {packages.map((tour, index) => (
              <button
                key={tour.id}
                type="button"
                role="tab"
                aria-selected={selectedIndex === index}
                aria-label={`Tampilkan ${tour.title}`}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`min-h-11 shrink-0 rounded-pill border px-4 text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  selectedIndex === index
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-surface text-muted-foreground hover:bg-subtle'
                }`}
              >
                {tour.title}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 justify-end gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Paket unggulan sebelumnya"
              onClick={() => emblaApi?.scrollPrev()}
            >
              <ChevronLeft aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Paket unggulan berikutnya"
              onClick={() => emblaApi?.scrollNext()}
            >
              <ChevronRight aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FeaturedBanner({
  tour,
  onBook,
  onViewDetail,
}: {
  tour: TourPackageWithGalleries;
  onBook: (tour: TourPackageWithGalleries) => void;
  onViewDetail: (tour: TourPackageWithGalleries) => void;
}) {
  const basePrice = tour.price ?? 0;
  const fallbackImage = imageByDestination[tour.destination ?? ''] || '/images/figma/figma-public-hero.png';
  const hasLegacyDiscount = tour.discount_price != null && tour.discount_price < basePrice;
  const salePrice = hasLegacyDiscount ? (tour.discount_price ?? basePrice) : basePrice;
  const hasOriginalPrice = tour.original_price != null && tour.original_price > salePrice;
  const referencePrice = hasOriginalPrice ? tour.original_price as number : hasLegacyDiscount ? basePrice : null;
  const discountPercent = referencePrice ? Math.round((1 - salePrice / referencePrice) * 100) : 0;
  const promoText = hasOriginalPrice || hasLegacyDiscount
    ? `Hemat ${discountPercent}%`
    : tour.promo_label?.trim() || '';
  const itinerary = Array.isArray(tour.itinerary) ? tour.itinerary as unknown as ItineraryDay[] : [];
  const formatHighlight = (day: ItineraryDay, text: string) => {
    const description = text.trim();
    if (!description || !description.replace(/^hari\s*\d+\s*:?\s*/i, '').trim()) return null;
    return /^hari\s*\d+/i.test(description) ? description : `Hari ${day.day ?? 1}: ${description}`;
  };
  const highlights = itinerary.flatMap((day) => {
    const title = formatHighlight(day, String(day?.title ?? ''));
    const activities = Array.isArray(day?.activities)
      ? day.activities.map((activity) => formatHighlight(day, String(activity ?? ''))).filter((item): item is string => item !== null)
      : [];
    return [...(title ? [title] : []), ...activities];
  }).slice(0, 4);

  return (
    <article className="grid h-auto min-w-0 grid-cols-1 overflow-hidden rounded-3xl border border-border bg-surface lg:h-[440px] lg:grid-cols-12">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle lg:col-span-7 lg:aspect-auto lg:h-full">
        <img
          src={tour.thumbnail_url || fallbackImage}
          alt={`Paket wisata ${tour.destination}: ${tour.title}`}
          className="h-full w-full object-cover object-center"
          loading="lazy"
          onError={(event) => { event.currentTarget.src = fallbackImage; }}
        />
        {promoText ? <Badge variant="discount" className="absolute left-4 top-4">{promoText}</Badge> : null}
      </div>
      <div className="flex h-full min-w-0 flex-col justify-between p-6 lg:col-span-5 lg:p-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-body-s text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5"><MapPin aria-hidden="true" className="w-4 h-4 shrink-0 text-tertiary-foreground" strokeWidth={1.75} /><span className="truncate">{tour.destination}</span></span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex shrink-0 items-center gap-1.5"><Clock3 aria-hidden="true" className="w-4 h-4 shrink-0 text-tertiary-foreground" strokeWidth={1.75} />{tour.duration_days} Hari</span>
          </div>
          <h3 className="line-clamp-2 font-heading text-[28px] leading-9 font-bold tracking-tight text-foreground md:text-h2">{tour.title}</h3>
          {highlights.length > 0 ? (
            <ul className="space-y-2 pl-5 text-body-s text-muted-foreground marker:text-primary">
              {highlights.map((highlight, index) => <li key={`${tour.id}-${index}`} className="truncate">{highlight}</li>)}
            </ul>
          ) : null}
        </div>
        <div className="space-y-4">
          <div className="border-t border-border pt-5">
            <p className="text-caption text-tertiary-foreground">Mulai dari</p>
            {referencePrice != null ? <p className="text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(referencePrice)}</p> : null}
            <p className="font-body text-[24px] font-bold leading-8 text-foreground tabular-nums">
              {formatRupiah(salePrice)} <span className="text-caption font-medium text-muted-foreground">/orang</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button size="sm" className="min-h-11 px-3 text-body-s" onClick={() => onBook(tour)}>Pesan Sekarang</Button>
            <Button type="button" variant="outline" size="sm" className="min-h-11 px-3 text-body-s" onClick={() => onViewDetail(tour)}>Lihat Detail</Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PackageCard({
  tour,
  onBook,
  onViewDetail,
}: {
  tour: TourPackageWithGalleries;
  onBook: (tour: TourPackageWithGalleries) => void;
  onViewDetail: (tour: TourPackageWithGalleries) => void;
}) {
  const basePrice = tour.price ?? 0;
  const hasDiscount = tour.discount_price != null && tour.discount_price < basePrice;
  const price = hasDiscount ? (tour.discount_price ?? basePrice) : basePrice;
  const hasOriginalPrice = tour.original_price != null && tour.original_price > price;
  const referencePrice = hasOriginalPrice ? tour.original_price : hasDiscount ? basePrice : null;
  const discountPercent = referencePrice ? Math.round((1 - price / referencePrice) * 100) : 0;
  const promoText = referencePrice ? `Hemat ${discountPercent}%` : tour.promo_label?.trim() || '';
  const fallbackImage = imageByDestination[tour.destination ?? ''] || '/images/figma/figma-public-hero.png';

  return (
    <Card padding="none" className="group flex h-full min-w-0 flex-col overflow-hidden transition-colors duration-200 hover:border-border-strong motion-reduce:transition-none">
      <button
        type="button"
        onClick={() => onViewDetail(tour)}
        aria-label={`Lihat detail paket ${tour.title} di ${tour.destination}`}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-subtle text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <img
          src={tour.thumbnail_url || fallbackImage}
          alt={`Paket wisata ${tour.destination}: ${tour.title}`}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          loading="lazy"
          onError={(event) => { event.currentTarget.src = fallbackImage; }}
        />
        {tour.is_featured ? <Badge variant="featured" className="pointer-events-none absolute left-4 top-4">Unggulan</Badge> : null}
        {promoText ? <Badge variant="discount" className="pointer-events-none absolute right-4 top-4">{promoText}</Badge> : null}
      </button>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center gap-2 text-caption text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5"><MapPin aria-hidden="true" className="w-4 h-4 shrink-0 text-tertiary-foreground" strokeWidth={1.75} /><span className="truncate">{tour.destination}</span></span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex shrink-0 items-center gap-1.5"><Clock3 aria-hidden="true" className="w-4 h-4 shrink-0 text-tertiary-foreground" strokeWidth={1.75} />{tour.duration_days} Hari</span>
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onViewDetail(tour)}
            className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="line-clamp-2 min-h-[3.25rem] font-heading text-h4 text-foreground">{tour.title}</h3>
          </button>
          <p className="line-clamp-2 min-h-[2.5rem] text-body-s text-muted-foreground">{tour.summary || 'Jelajahi destinasi pilihan bersama perjalanan yang nyaman dan berkesan.'}</p>
        </div>
        <div className="mt-auto space-y-3 border-t border-border/60 pt-3">
          <div className="min-w-0">
            <p className="text-caption text-tertiary-foreground">Mulai dari</p>
            {referencePrice != null ? (
              <p className="text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(referencePrice)}</p>
            ) : null}
            <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">
              {formatRupiah(price)} <span className="text-caption font-medium text-muted-foreground">/orang</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="h-11 w-full min-w-0 px-2 text-body-s"
              onClick={() => onViewDetail(tour)}
            >
              Lihat Detail
            </Button>
            <Button
              type="button"
              size="md"
              variant="primary"
              className="h-11 w-full min-w-0 px-2 text-body-s"
              onClick={() => onBook(tour)}
            >
              Pesan Sekarang
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function PackageGridSkeleton({ count }: { count: number }) {
  return (
    <div aria-label="Memuat paket wisata" aria-busy="true" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} padding="none" className="animate-pulse overflow-hidden">
          <div className="aspect-[4/3] bg-subtle" />
          <div className="space-y-4 p-6">
            <div className="h-4 w-2/5 rounded-sm bg-subtle" />
            <div className="h-7 w-4/5 rounded-sm bg-subtle" />
            <div className="h-10 rounded-sm bg-subtle" />
            <div className="h-12 rounded-sm bg-subtle" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function AsyncError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-start gap-3">
      <p className="text-body-m text-foreground">Paket wisata belum dapat dimuat. Silakan coba kembali.</p>
      <Button variant="outline" onClick={onRetry}>Coba lagi</Button>
    </Card>
  );
}
