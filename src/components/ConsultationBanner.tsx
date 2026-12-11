import type { ComponentType } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { InstagramIcon, WhatsAppIcon } from './icons/BrandIcons';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { Button, Card } from './ui';
import { PublicReveal } from './PublicReveal';
import { formatWhatsAppDisplay } from '../lib/format';

interface ContactItem {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  breakAll?: boolean;
}

function getInstagramHandle(url?: string) {
  if (!url) return '';
  const normalized = url
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/?/i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '');
  const [handle] = normalized.split(/[/?#]/);
  return handle ? `@${handle}` : '';
}

export function ConsultationBanner() {
  const { data: settings, isLoading, isError, refetch } = usePublicSettings();
  const whatsappUrl = getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin merencanakan perjalanan wisata.');
  const instagramUrl = settings?.instagram_url?.trim() || '';
  const instagramHandle = getInstagramHandle(instagramUrl);
  const email = settings?.email?.trim() || 'info@haditrip.com';
  const contactItems: ContactItem[] = [
    {
      icon: WhatsAppIcon,
      label: 'WhatsApp',
      value: formatWhatsAppDisplay(settings?.whatsapp_number),
      href: whatsappUrl,
      external: true,
    },
    {
      icon: Mail,
      label: 'Email',
      value: email,
      href: `mailto:${email}`,
      breakAll: true,
    },
    {
      icon: InstagramIcon,
      label: 'Instagram',
      value: instagramHandle || 'Belum tersedia',
      href: instagramHandle ? instagramUrl : undefined,
      external: true,
      breakAll: true,
    },
    {
      icon: MapPin,
      label: 'Alamat kantor',
      value: settings?.office_address || 'Informasi alamat belum tersedia.',
    },
  ];

  return (
    <section id="kontak" className="scroll-mt-24 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 xl:px-20">
        <div className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-12">
          <PublicReveal>
            <div className="flex flex-col items-start gap-5">
              <div>
                <h2 className="mb-3 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">Rencanakan Perjalanan dengan Yakin</h2>
                <p className="max-w-prose text-body-m text-muted-foreground">Konsultasikan rute dan budget secara gratis via WhatsApp. Kami bantu menyusun itinerary yang jelas dan memberikan rincian harga transparan tanpa biaya tersembunyi sebelum Anda memesan.</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Button size="lg" onClick={() => window.open(whatsappUrl, '_blank', 'noopener,noreferrer')}>
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  Konsultasi Gratis via WhatsApp
                </Button>
                {instagramHandle ? (
                  <Button size="lg" variant="outline" onClick={() => window.open(instagramUrl, '_blank', 'noopener,noreferrer')}>
                    <InstagramIcon className="w-4 h-4 shrink-0" />
                    Instagram
                  </Button>
                ) : null}
              </div>
            </div>
          </PublicReveal>

          <PublicReveal delay={75}>
            {isLoading ? (
              <ContactSkeleton />
            ) : isError ? (
              <Card className="flex flex-col items-start gap-3">
                <p className="text-body-s text-muted-foreground">Informasi kontak belum dapat dimuat.</p>
                <Button variant="outline" size="sm" onClick={() => void refetch()}>Coba lagi</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {contactItems.map(({ icon: Icon, label, value, href, external, breakAll }) => (
                  <Card key={label} padding="sm" className="h-full min-w-0">
                    <div className="flex h-full items-start gap-3">
                      <Icon aria-hidden="true" className="mt-0.5 w-5 h-5 shrink-0 text-primary" strokeWidth={1.75} />
                      <div className="min-w-0 flex-1">
                        <p className="text-caption text-tertiary-foreground">{label}</p>
                        {href ? (
                          <a
                            href={href}
                            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            className={`block ${breakAll ? 'break-all' : 'break-words'} text-body-m text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                          >
                            {value}
                          </a>
                        ) : (
                          <p className={`whitespace-pre-line ${breakAll ? 'break-all' : 'break-words'} text-body-m text-foreground`}>
                            {value}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </PublicReveal>
        </div>
      </div>
    </section>
  );
}

function ContactSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Memuat informasi kontak">
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index} padding="sm" className="animate-pulse">
          <div className="flex items-start gap-3">
            <div className="size-5 shrink-0 rounded-sm bg-subtle" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-16 rounded-sm bg-subtle" />
              <div className="h-4 w-3/4 rounded-sm bg-subtle" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
