import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { buildPackagePhotos, type TourPackageWithGalleries, type ItineraryDay, type PackageFacilities } from '../services/packageService';
import { formatRupiah } from '../lib/format';
import { PackageGallerySlider } from './PackageGallerySlider';
import { Badge, Button, Card, Modal } from './ui';

interface TourModalProps {
  tour: TourPackageWithGalleries | null;
  isOpen: boolean;
  onClose: () => void;
  onBookNow: (tour: TourPackageWithGalleries) => void;
}

export function TourModal({ tour, isOpen, onClose, onBookNow }: TourModalProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (!isOpen || !tour) return null;

  const isShuttle = tour.service_type === 'shuttle';
  const facilities = normalizeFacilities(tour.facilities);
  const itinerary = normalizeItinerary(tour.itinerary);
  const basePrice = tour.price ?? 0;
  const hasDiscount = !isShuttle && tour.discount_price != null && tour.discount_price < basePrice;
  const displayPrice = hasDiscount ? (tour.discount_price ?? basePrice) : basePrice;
  const photos = buildPackagePhotos(tour.thumbnail_url, tour.package_galleries);
  const shuttleBadge = tour.promo_label?.trim() || 'Antar Jemput';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      disableClose={isLightboxOpen}
      title={tour.title}
      description={isShuttle ? tour.destination : `${tour.destination} · ${tour.duration_days} hari`}
      size="lg"
      className="sm:max-w-[1120px]"
      closeLabel={isShuttle ? 'Tutup detail rute' : 'Tutup detail paket'}
      footer={(
        <div className="flex w-full items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption text-muted-foreground">{isShuttle ? 'Tarif flat' : 'Harga per orang'}</p>
            {hasDiscount ? <p className="text-body-s text-tertiary-foreground line-through tabular-nums">{formatRupiah(tour.price)}</p> : null}
            <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">
              {formatRupiah(displayPrice)}{' '}
              {isShuttle ? <span className="text-caption font-medium text-muted-foreground">/ mobil</span> : null}
            </p>
          </div>
          <Button size="md" className="sm:h-[52px] sm:px-7" onClick={() => onBookNow(tour)}>
            <span className="sm:hidden">Pesan</span>
            <span className="hidden sm:inline">Pesan Sekarang</span>
          </Button>
        </div>
      )}
    >
      <div className="w-full space-y-5 pb-6">
        <PackageGallerySlider
          photos={photos}
          altPrefix={`Paket wisata ${tour.destination}: ${tour.title}`}
          onLightboxChange={setIsLightboxOpen}
          badge={
            isShuttle ? (
              <Badge variant="default">{shuttleBadge}</Badge>
            ) : tour.is_featured ? (
              <Badge variant="featured">Unggulan</Badge>
            ) : undefined
          }
        />

        {tour.summary ? (
          <section>
            <p className="text-body-m leading-relaxed text-muted-foreground">{tour.summary}</p>
          </section>
        ) : null}

        {(facilities.include.length > 0 || facilities.exclude.length > 0) ? (
          <div className="space-y-4">
            {facilities.include.length ? (
              <FacilityList
                title={isShuttle ? 'Spesifikasi Unit & Layanan' : 'Sudah Termasuk'}
                items={facilities.include}
                included
              />
            ) : null}
            {facilities.exclude.length ? (
              <FacilityList title="Belum Termasuk" items={facilities.exclude} />
            ) : null}
          </div>
        ) : null}

        {itinerary.length > 0 ? (
          <section className="space-y-4">
            <div>
              <p className="text-caption font-semibold uppercase tracking-[0.04em] text-primary">Rencana perjalanan</p>
              <h3 className="mt-1 font-heading text-h4 text-foreground">Jadwal Perjalanan (Itinerary)</h3>
            </div>
            <div className="space-y-3">
              {itinerary.map((step, index) => <ItineraryCard key={`${step.day}-${index}`} step={step} />)}
            </div>
          </section>
        ) : null}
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
      <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex items-start gap-2 text-body-s text-muted-foreground">
            {included ? <Check aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 text-success-fg" strokeWidth={1.75} /> : <X aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 text-danger-fg" strokeWidth={1.75} />}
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
