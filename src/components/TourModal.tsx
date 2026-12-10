import { Check, Clock3, MapPin, X } from 'lucide-react';
import type { TourPackageWithGalleries, ItineraryDay, PackageFacilities } from '../services/packageService';
import { formatRupiah } from '../lib/format';
import { Badge, Button, Card, Modal } from './ui';

interface TourModalProps {
  tour: TourPackageWithGalleries | null;
  isOpen: boolean;
  onClose: () => void;
  onBookNow: (tour: TourPackageWithGalleries) => void;
}

export function TourModal({ tour, isOpen, onClose, onBookNow }: TourModalProps) {
  if (!isOpen || !tour) return null;

  const facilities = normalizeFacilities(tour.facilities);
  const itinerary = normalizeItinerary(tour.itinerary);
  const hasDiscount = tour.discount_price !== null && tour.discount_price < tour.price;
  const displayPrice = hasDiscount ? tour.discount_price as number : tour.price;
  const galleries = [...tour.package_galleries].sort((a, b) => a.sort_order - b.sort_order);
  const photos = [tour.thumbnail_url, ...galleries.map((gallery) => gallery.image_url)].filter((url): url is string => Boolean(url));
  const fallbackImage = '/images/figma/figma-public-hero.png';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tour.title}
      description={`${tour.destination} · ${tour.duration_days} hari`}
      size="lg"
      className="sm:max-w-[1120px]"
      closeLabel="Tutup detail paket"
      footer={(
        <div className="flex w-full items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption text-muted-foreground">Harga per orang</p>
            {hasDiscount ? <p className="text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(tour.price)}</p> : null}
            <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">{formatRupiah(displayPrice)}</p>
          </div>
          <Button size="md" className="sm:h-[52px] sm:px-7" onClick={() => onBookNow(tour)}>
            <span className="sm:hidden">Pesan</span>
            <span className="hidden sm:inline">Pesan Sekarang</span>
          </Button>
        </div>
      )}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-subtle sm:row-span-2 sm:aspect-auto sm:min-h-[360px]">
            <img src={photos[0] || fallbackImage} alt={`Paket wisata ${tour.destination}: ${tour.title}`} className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.src = fallbackImage; }} />
            {tour.is_featured ? <Badge variant="featured" className="absolute left-4 top-4">Unggulan</Badge> : null}
          </div>
          {photos.slice(1, 3).map((photo, index) => (
            <div key={`${tour.id}-gallery-${index}`} className="relative hidden aspect-[4/3] overflow-hidden rounded-lg border border-border bg-subtle sm:block">
              <img src={photo} alt={`${tour.title} di ${tour.destination}, foto ${index + 2}`} className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.src = fallbackImage; }} />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,0.6fr)]">
          <div className="min-w-0 space-y-8">
            <section className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-body-s text-muted-foreground">
                <span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{tour.destination}</span>
                <span className="inline-flex items-center gap-2"><Clock3 aria-hidden="true" className="size-4 text-primary" />{tour.duration_days} hari</span>
              </div>
              {tour.summary ? <p className="max-w-prose text-body-m text-muted-foreground">{tour.summary}</p> : null}
            </section>

            {itinerary.length > 0 ? (
              <section className="space-y-4">
                <div>
                  <p className="text-caption font-semibold uppercase tracking-[0.04em] text-primary">Rencana perjalanan</p>
                  <h3 className="mt-1 font-heading text-h4 text-foreground">Itinerary</h3>
                </div>
                <div className="space-y-3">
                  {itinerary.map((step, index) => <ItineraryCard key={`${step.day}-${index}`} step={step} />)}
                </div>
              </section>
            ) : null}
          </div>

          {(facilities.include.length > 0 || facilities.exclude.length > 0) ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {facilities.include.length ? <FacilityList title="Sudah Termasuk" items={facilities.include} included /> : null}
              {facilities.exclude.length ? <FacilityList title="Belum Termasuk" items={facilities.exclude} /> : null}
            </div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

function ItineraryCard({ step }: { step: ItineraryDay }) {
  return (
    <Card padding="sm" className="flex gap-4">
      <Badge variant="neutral" className="shrink-0">Hari {step.day}</Badge>
      <div className="min-w-0 space-y-2">
        <h4 className="font-heading text-label text-foreground">{step.title}</h4>
        <ul className="space-y-2 text-body-s text-muted-foreground">
          {step.activities.map((activity, index) => <li key={`${step.day}-activity-${index}`} className="flex items-start gap-2"><span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-primary" />{activity}</li>)}
        </ul>
      </div>
    </Card>
  );
}

function FacilityList({ title, items, included = false }: { title: string; items: string[]; included?: boolean }) {
  return (
    <Card padding="sm">
      <h3 className="font-heading text-label text-foreground">{title}</h3>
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

function normalizeFacilities(value: TourPackageWithGalleries['facilities']): PackageFacilities {
  if (!value || Array.isArray(value) || typeof value !== 'object') return { include: [], exclude: [] };
  const facilities = value as { include?: unknown; exclude?: unknown };
  return {
    include: Array.isArray(facilities.include) ? facilities.include.filter((item): item is string => typeof item === 'string') : [],
    exclude: Array.isArray(facilities.exclude) ? facilities.exclude.filter((item): item is string => typeof item === 'string') : [],
  };
}

function normalizeItinerary(value: TourPackageWithGalleries['itinerary']): ItineraryDay[] {
  if (!Array.isArray(value)) return [];
  return value.reduce<ItineraryDay[]>((days, item) => {
    if (!item || Array.isArray(item) || typeof item !== 'object') return days;
    const candidate = item as { day?: unknown; title?: unknown; activities?: unknown };
    if (typeof candidate.day !== 'number' || typeof candidate.title !== 'string' || !Array.isArray(candidate.activities)) return days;
    days.push({ day: candidate.day, title: candidate.title, activities: candidate.activities.filter((activity): activity is string => typeof activity === 'string') });
    return days;
  }, []);
}
