import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Clock3, MapPin } from 'lucide-react';
import { getPublicPackages } from '../services/packageService';
import type { ItineraryDay, TourPackageWithGalleries } from '../services/packageService';
import { formatRupiah } from '../lib/format';
import { Badge, Button, Card, SegmentedFilter } from './ui';
import { PublicReveal } from './PublicReveal';

interface TourSectionProps {
  onSelectTour: (tour: TourPackageWithGalleries) => void;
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

export function TourSection({ onSelectTour, onBookTour, destinationFilter, durationFilter, onClearFilters }: TourSectionProps) {
  const { data: packages = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public-packages'],
    queryFn: getPublicPackages,
  });
  const [selectedDestination, setSelectedDestination] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);
  const destinations = useMemo(() => Array.from(new Set(packages.map((item) => item.destination).filter(Boolean))).sort(), [packages]);
  const activeDestination = destinationFilter || selectedDestination;
  const filteredPackages = packages.filter((tour) => {
    const matchesDestination = !activeDestination || tour.destination === activeDestination;
    const matchesDuration = !durationFilter || String(tour.duration_days) === durationFilter;
    return matchesDestination && matchesDuration;
  });
  const featuredPackages = packages.filter((tour) => tour.is_featured);
  const handleDestination = (destination: string) => {
    setSelectedDestination(destination);
    if (destinationFilter || durationFilter) onClearFilters();
  };

  return (
    <section id="paket-wisata" className="bg-background py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-20">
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
              <FeaturedShowcase packages={featuredPackages} onBook={onBookTour} onDetails={onSelectTour} />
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
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredPackages.slice(0, visibleCount).map((tour, index) => (
                  <PublicReveal key={tour.id} delay={index * 75}>
                    <PackageCard tour={tour} onSelect={onSelectTour} onBook={onBookTour} />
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
  );
}

function FeaturedShowcase({
  packages,
  onBook,
  onDetails,
}: {
  packages: TourPackageWithGalleries[];
  onBook: (tour: TourPackageWithGalleries) => void;
  onDetails: (tour: TourPackageWithGalleries) => void;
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
              <FeaturedBanner tour={tour} onBook={onBook} onDetails={onDetails} />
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
              <ChevronLeft aria-hidden="true" className="size-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Paket unggulan berikutnya"
              onClick={() => emblaApi?.scrollNext()}
            >
              <ChevronRight aria-hidden="true" className="size-5" />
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
  onDetails,
}: {
  tour: TourPackageWithGalleries;
  onBook: (tour: TourPackageWithGalleries) => void;
  onDetails: (tour: TourPackageWithGalleries) => void;
}) {
  const fallbackImage = imageByDestination[tour.destination] || '/images/figma/figma-public-hero.png';
  const hasLegacyDiscount = tour.discount_price !== null && tour.discount_price < tour.price;
  const salePrice = hasLegacyDiscount ? tour.discount_price as number : tour.price;
  const hasOriginalPrice = tour.original_price != null && tour.original_price > salePrice;
  const referencePrice = hasOriginalPrice ? tour.original_price as number : hasLegacyDiscount ? tour.price : null;
  const discountPercent = referencePrice ? Math.round((1 - salePrice / referencePrice) * 100) : 0;
  const promoText = hasOriginalPrice || hasLegacyDiscount
    ? `Hemat ${discountPercent}%`
    : tour.promo_label?.trim();
  const itinerary = Array.isArray(tour.itinerary) ? tour.itinerary as unknown as ItineraryDay[] : [];
  const formatHighlight = (day: ItineraryDay, text: string) => {
    const description = text.trim();
    if (!description || !description.replace(/^hari\s*\d+\s*:?\s*/i, '').trim()) return null;
    return /^hari\s*\d+/i.test(description) ? description : `Hari ${day.day}: ${description}`;
  };
  const highlights = itinerary.flatMap((day) => {
    const title = formatHighlight(day, day.title);
    const activities = Array.isArray(day.activities)
      ? day.activities.map((activity) => formatHighlight(day, activity)).filter((item): item is string => item !== null)
      : [];
    return [...(title ? [title] : []), ...activities];
  }).slice(0, 4);

  return (
    <article className="grid h-auto min-w-0 grid-cols-1 overflow-hidden rounded-3xl border border-border bg-surface lg:h-[440px] lg:grid-cols-12">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle lg:col-span-7 lg:aspect-auto lg:h-full">
        <img
          src={tour.thumbnail_url || fallbackImage}
          alt={tour.title}
          className="h-full w-full object-cover object-center"
          loading="lazy"
          onError={(event) => { event.currentTarget.src = fallbackImage; }}
        />
        {promoText ? <Badge variant="discount" className="absolute left-4 top-4">{promoText}</Badge> : null}
      </div>
      <div className="flex h-full min-w-0 flex-col justify-between p-6 lg:col-span-5 lg:p-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-body-s text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5"><MapPin aria-hidden="true" className="size-4 shrink-0 text-tertiary-foreground" /><span className="truncate">{tour.destination}</span></span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex shrink-0 items-center gap-1.5"><Clock3 aria-hidden="true" className="size-4 text-tertiary-foreground" />{tour.duration_days} Hari</span>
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
            <Button size="sm" variant="outline" className="min-h-11 px-3 text-body-s" onClick={() => onDetails(tour)}>Lihat Detail</Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PackageCard({
  tour,
  onSelect,
  onBook,
}: {
  tour: TourPackageWithGalleries;
  onSelect: (tour: TourPackageWithGalleries) => void;
  onBook: (tour: TourPackageWithGalleries) => void;
}) {
  const hasDiscount = tour.discount_price !== null && tour.discount_price < tour.price;
  const price = hasDiscount ? tour.discount_price as number : tour.price;
  const hasOriginalPrice = tour.original_price != null && tour.original_price > price;
  const referencePrice = hasOriginalPrice ? tour.original_price : hasDiscount ? tour.price : null;
  const discountPercent = referencePrice ? Math.round((1 - price / referencePrice) * 100) : 0;
  const promoText = referencePrice ? `Hemat ${discountPercent}%` : tour.promo_label?.trim();
  const fallbackImage = imageByDestination[tour.destination] || '/images/figma/figma-public-hero.png';

  return (
    <Card padding="none" className="group flex min-w-0 flex-col overflow-hidden transition-colors duration-200 hover:border-border-strong motion-reduce:transition-none">
      <button
        type="button"
        onClick={() => onSelect(tour)}
        aria-label={`Lihat detail paket ${tour.title}`}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-subtle text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <img
          src={tour.thumbnail_url || fallbackImage}
          alt={tour.title}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          loading="lazy"
          onError={(event) => { event.currentTarget.src = fallbackImage; }}
        />
        {tour.is_featured ? <Badge variant="featured" className="pointer-events-none absolute left-4 top-4">Unggulan</Badge> : null}
        {promoText ? <Badge variant="discount" className="pointer-events-none absolute right-4 top-4">{promoText}</Badge> : null}
      </button>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center gap-2 text-caption text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1"><MapPin aria-hidden="true" className="size-4 shrink-0 text-tertiary-foreground" /><span className="truncate">{tour.destination}</span></span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex shrink-0 items-center gap-1"><Clock3 aria-hidden="true" className="size-4 text-tertiary-foreground" />{tour.duration_days} Hari</span>
        </div>
        <div className="min-h-[84px] space-y-2">
          <button
            type="button"
            onClick={() => onSelect(tour)}
            className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="line-clamp-2 font-heading text-h4 text-foreground">{tour.title}</h3>
          </button>
          <p className="line-clamp-2 text-body-s text-muted-foreground">{tour.summary || 'Jelajahi destinasi pilihan bersama perjalanan yang nyaman dan berkesan.'}</p>
        </div>
        <div className="mt-auto space-y-3 border-t border-border/60 pt-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <div className="min-w-0">
              <p className="text-caption text-tertiary-foreground">Mulai dari</p>
              <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">
                {formatRupiah(price)} <span className="text-caption font-medium text-muted-foreground">/orang</span>
              </p>
            </div>
            {referencePrice != null ? (
              <p className="pb-0.5 text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(referencePrice)}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              size="md"
              variant="outline"
              className="h-11 w-full min-w-0 px-2 text-body-s"
              onClick={() => onSelect(tour)}
            >
              Lihat Detail
            </Button>
            <Button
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
