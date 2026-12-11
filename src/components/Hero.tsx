import { useState } from 'react';
import { ArrowDown, Search } from 'lucide-react';
import { WhatsAppIcon } from './icons/BrandIcons';
import { Button, Card, Select } from './ui';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import type { TourPackageWithGalleries } from '../services/packageService';

interface HeroProps {
  packages: TourPackageWithGalleries[];
  isLoading: boolean;
  onSearch: (destination: string, duration: string) => void;
}

export function Hero({ packages, isLoading, onSearch }: HeroProps) {
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState('');
  const { data: settings } = usePublicSettings();
  const destinations = Array.from(new Set(packages.map((item) => item.destination).filter(Boolean))).sort();
  const durations = Array.from(new Set(packages.map((item) => item.duration_days))).sort((a, b) => a - b);
  const heroImage = settings?.hero_banner_url || '/images/figma/figma-public-hero.png';

  return (
    <section className="bg-background px-5 pb-20 pt-8 md:px-8 md:pb-24 xl:px-20">
      <div className="relative mx-auto max-w-[1280px]">
        <div className="relative flex min-h-[480px] items-end overflow-hidden rounded-xl border border-border md:min-h-[600px]">
          <img
            src={heroImage}
            alt="Pemandangan perjalanan wisata di Indonesia"
            className="absolute inset-0 size-full object-cover"
            onError={(event) => {
              event.currentTarget.src = '/images/figma/figma-public-hero.png';
            }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-scrim-image" />
          <div className="relative z-10 max-w-3xl space-y-4 px-6 pb-20 pt-16 text-primary-foreground md:px-16 md:pb-28">
            <h1 className="font-heading text-[32px] font-bold leading-[40px] tracking-[-0.02em] md:text-h1 md:leading-[52px]">
              Wujudkan Liburan Indonesia yang Lebih Terencana
            </h1>
            <p className="max-w-prose text-body-m leading-6 text-primary-foreground/90 md:text-body-l md:leading-7">
              Konsultasikan rute dan budget Anda gratis lewat WhatsApp. Nikmati itinerary yang jelas, rincian harga transparan tanpa biaya tersembunyi, dan pendampingan tim kami sejak persiapan hingga perjalanan.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button size="lg" onClick={() => document.getElementById('paket-wisata')?.scrollIntoView()}>
                Lihat Paket Wisata
                <ArrowDown aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground/50 bg-surface/95 text-foreground hover:bg-surface"
                onClick={() => document.getElementById('antar-jemput')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Antar Jemput Bandara
                <ArrowDown aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground/50 bg-surface/95 text-foreground hover:bg-surface"
                onClick={() => window.open(getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin bertanya tentang paket wisata.'), '_blank', 'noopener,noreferrer')}
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                Tanya via WhatsApp
              </Button>
            </div>
          </div>
        </div>

        <Card id="hero-package-search" padding="sm" className="relative z-20 mx-auto -mt-10 grid w-full max-w-[960px] grid-cols-1 items-end gap-3 border-border bg-surface p-4 md:h-20 md:grid-cols-[1fr_1fr_auto] md:items-center md:gap-4 md:px-4 md:py-2">
          <Select
            id="hero-destination"
            label="Destinasi"
            value={destination}
            onValueChange={setDestination}
            options={[
              { value: '', label: 'Semua destinasi' },
              ...destinations.map((destination) => ({ value: destination, label: destination })),
            ]}
            placeholder="Pilih destinasi"
            className="h-12 border-0 bg-transparent px-0 text-body-m focus:ring-0 md:h-9"
            wrapperClassName="gap-1"
          />
          <Select
            id="hero-duration"
            label="Durasi"
            value={duration}
            onValueChange={setDuration}
            options={[
              { value: '', label: 'Semua durasi' },
              ...durations.map((days) => ({ value: String(days), label: `${days} hari` })),
            ]}
            placeholder="Pilih durasi"
            className="h-12 border-0 bg-transparent px-0 text-body-m focus:ring-0 md:h-9"
            wrapperClassName="gap-1"
          />
          <Button size="md" className="w-full md:w-auto" onClick={() => onSearch(destination, duration)}>
            <Search aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            Cari Paket
          </Button>
        </Card>
        <p className="mx-auto mt-5 max-w-[960px] text-body-s text-muted-foreground tabular-nums" aria-live="polite">
          {isLoading ? <span className="inline-block h-5 w-48 animate-pulse rounded-sm bg-subtle" aria-label="Memuat jumlah paket" /> : `${packages.length} paket aktif untuk perjalanan Anda`}
        </p>
      </div>
    </section>
  );
}
