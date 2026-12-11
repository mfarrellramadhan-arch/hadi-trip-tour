import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { usePublicGalleries } from '../hooks/useGalleries';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import type { TripGallery } from '../types/database';
import { getPackageById, type TourPackageWithGalleries } from '../services/packageService';
import { Button, Card, Modal } from './ui';

interface GallerySectionProps {
  packages: TourPackageWithGalleries[];
  onSelectTour: (tour: TourPackageWithGalleries) => void;
}

export function GallerySection({ packages, onSelectTour }: GallerySectionProps) {
  const { data: galleries, isLoading, isError, refetch } = usePublicGalleries();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null || !galleries?.length) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveIndex((index) => index === null ? null : (index - 1 + galleries.length) % galleries.length);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveIndex((index) => index === null ? null : (index + 1) % galleries.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, galleries]);

  if (!isLoading && !isError && (!galleries || galleries.length === 0)) return null;

  const visibleGalleries = galleries?.slice(0, 5) ?? [];
  const activeGallery = activeIndex === null ? null : galleries?.[activeIndex] ?? null;

  return (
    <section id="galeri" className="scroll-mt-24 bg-surface py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 xl:px-20">
        <header className="mb-8 md:mb-10">
          <h2 className="font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">
            Momen Nyata di Setiap Perjalanan
          </h2>
          <p className="mt-3 max-w-prose text-body-m text-muted-foreground">
            Lihat pengalaman seru para traveler saat menjelajahi destinasi pilihan bersama kami.
          </p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 lg:aspect-[2/1] lg:grid-cols-4 lg:grid-rows-2 lg:gap-4" aria-label="Memuat galeri" aria-busy="true">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className={`aspect-[4/3] animate-pulse rounded-lg bg-subtle lg:aspect-auto ${index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`} />
            ))}
          </div>
        ) : isError ? (
          <Card className="flex flex-col items-start gap-3">
            <p role="alert" className="text-body-m text-foreground">Galeri belum dapat dimuat. Silakan coba kembali.</p>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba lagi</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:aspect-[2/1] lg:grid-cols-4 lg:grid-rows-2 lg:gap-4">
            {visibleGalleries.map((gallery, index) => (
              <GalleryTile key={gallery.id} gallery={gallery} featured={index === 0} onClick={() => setActiveIndex(index)} />
            ))}
          </div>
        )}
      </div>

      <GalleryLightbox
        gallery={activeGallery}
        onClose={() => setActiveIndex(null)}
        onPrevious={() => setActiveIndex((index) => index === null || !galleries?.length ? null : (index - 1 + galleries.length) % galleries.length)}
        onNext={() => setActiveIndex((index) => index === null || !galleries?.length ? null : (index + 1) % galleries.length)}
        packages={packages}
        onSelectTour={(tour) => {
          setActiveIndex(null);
          onSelectTour(tour);
        }}
      />
    </section>
  );
}

function GalleryTile({ gallery, featured, onClick }: { gallery: TripGallery; featured: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Lihat foto ${gallery.location}: ${gallery.caption}`}
      className={`group relative aspect-[4/3] min-w-0 cursor-pointer overflow-hidden rounded-2xl bg-subtle text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:aspect-auto ${featured ? 'lg:col-span-2 lg:row-span-2' : ''}`}
    >
      <img
        src={gallery.image_url}
        alt={`${gallery.caption} - ${gallery.location}`}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-scrim-image px-4 py-3 text-primary-foreground sm:px-5 sm:py-4">
        <span className="block truncate text-label">{gallery.location}</span>
        <span className="mt-0.5 block line-clamp-2 text-body-s text-primary-foreground/90">{gallery.caption}</span>
      </span>
    </button>
  );
}

function GalleryLightbox({
  gallery,
  onClose,
  onPrevious,
  onNext,
  packages,
  onSelectTour,
}: {
  gallery: TripGallery | null;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  packages: TourPackageWithGalleries[];
  onSelectTour: (tour: TourPackageWithGalleries) => void;
}) {
  const { data: settings } = usePublicSettings();
  const relatedPackage = gallery?.package_id ? packages.find((tour) => tour.id === gallery.package_id) : undefined;
  const { data: fetchedPackage, isLoading: isLoadingPackage } = useQuery({
    queryKey: ['public-gallery-package', gallery?.package_id],
    queryFn: () => getPackageById(gallery!.package_id!),
    enabled: Boolean(gallery?.package_id && !relatedPackage),
  });
  const detailPackage = relatedPackage ?? fetchedPackage ?? undefined;
  const message = gallery
    ? `Halo Hadi Trip, saya tertarik dengan rute ${gallery.location}${gallery.caption ? ` (${gallery.caption})` : ''}. Bisa minta informasi lebih lanjut?`
    : '';
  const whatsappUrl = getWhatsAppUrl(settings?.whatsapp_number, message);

  return (
    <Modal
      isOpen={Boolean(gallery)}
      onClose={onClose}
      title={gallery?.location ?? 'Pratinjau foto'}
      description={gallery?.trip_date ? `Perjalanan ${formatTripDate(gallery.trip_date)}` : undefined}
      size="lg"
      className="sm:max-w-[920px]"
      closeLabel="Tutup pratinjau foto"
    >
      {gallery ? (
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-lg bg-subtle">
            <img src={gallery.image_url} alt={`${gallery.caption} - ${gallery.location}`} className="mx-auto max-h-[55dvh] w-full object-contain" />
            <button type="button" onClick={onPrevious} aria-label="Sebelumnya" className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-scrim text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowLeft aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </button>
            <button type="button" onClick={onNext} aria-label="Berikutnya" className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-scrim text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowRight aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
            </button>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 space-y-2">
              <p className="inline-flex items-center gap-2 text-body-s font-semibold text-foreground"><MapPin aria-hidden="true" className="w-4 h-4 shrink-0 text-primary" strokeWidth={1.75} />{gallery.location}</p>
              {gallery.trip_date ? <p className="text-caption tabular-nums text-muted-foreground">{formatTripDate(gallery.trip_date)}</p> : null}
              <p className="max-w-prose text-body-m text-muted-foreground">{gallery.caption}</p>
            </div>
            {gallery.package_id ? (
              <Button className="w-full sm:w-auto" disabled={!detailPackage} onClick={() => detailPackage && onSelectTour(detailPackage)}>
                {isLoadingPackage ? 'Memuat Paket...' : 'Lihat Detail Paket'}
              </Button>
            ) : (
              <Button className="w-full sm:w-auto" onClick={() => window.open(whatsappUrl, '_blank', 'noopener,noreferrer')}>
                Tanya Rute Ini via WhatsApp
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function formatTripDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
