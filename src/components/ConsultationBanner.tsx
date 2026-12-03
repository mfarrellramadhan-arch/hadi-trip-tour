import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, Instagram, MapPin, MessageCircle, Wallet } from 'lucide-react';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { useToast } from './admin/ToastContext';
import { Button, Card } from './ui';
import { PublicReveal } from './PublicReveal';
import { formatWhatsAppDisplay } from '../lib/format';

export function ConsultationBanner() {
  const { data: settings, isLoading, isError, refetch } = usePublicSettings();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const whatsappUrl = getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin merencanakan perjalanan wisata.');
  const instagramUrl = settings?.instagram_url?.trim() || '';
  const hasInstagramLink = Boolean(
    instagramUrl && !/^https?:\/\/(?:www\.)?instagram\.com\/?$/i.test(instagramUrl),
  );
  const contactItems = [
    { icon: MapPin, label: 'Alamat kantor', value: settings?.office_address || 'Informasi alamat belum tersedia.' },
    { icon: MessageCircle, label: 'WhatsApp', value: formatWhatsAppDisplay(settings?.whatsapp_number) },
    ...(hasInstagramLink ? [{ icon: Instagram, label: 'Instagram', value: instagramUrl }] : []),
  ];

  const copyBankDetails = async () => {
    if (!settings?.bank_info) return;
    try {
      await navigator.clipboard.writeText(settings.bank_info);
      setCopied(true);
      showToast('Informasi pembayaran berhasil disalin.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Informasi pembayaran tidak dapat disalin.', 'error');
    }
  };

  return (
    <section id="kontak" className="bg-background py-16 md:py-24">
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
                  <MessageCircle aria-hidden="true" className="size-4" />
                  Konsultasi Gratis via WhatsApp
                </Button>
                {hasInstagramLink ? (
                  <Button size="lg" variant="outline" onClick={() => window.open(instagramUrl, '_blank', 'noopener,noreferrer')}>
                    <Instagram aria-hidden="true" className="size-4" />
                    Instagram
                  </Button>
                ) : null}
              </div>
            </div>
          </PublicReveal>

          <PublicReveal delay={75}>
          <div className="space-y-4">
            {isLoading ? (
              <ContactSkeleton />
            ) : isError ? (
              <Card className="flex flex-col items-start gap-3">
                <p className="text-body-s text-muted-foreground">Informasi kontak belum dapat dimuat.</p>
                <Button variant="outline" size="sm" onClick={() => void refetch()}>Coba lagi</Button>
              </Card>
            ) : (
              <Card className="space-y-4">
                {contactItems.map(({ icon: Icon, label, value }, index) => (
                  <div key={label}>
                    {index > 0 ? <div className="mb-4 border-t border-border" /> : null}
                    <div className="flex items-start gap-3">
                      <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" strokeWidth={1.5} />
                      <div className="min-w-0">
                        <p className="text-caption text-tertiary-foreground">{label}</p>
                        {label === 'Instagram' && hasInstagramLink ? (
                          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="break-all text-body-m text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{value}</a>
                        ) : label === 'WhatsApp' && settings?.whatsapp_number ? (
                          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="break-words text-body-m text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{value}</a>
                        ) : (
                          <p className="whitespace-pre-line break-words text-body-m text-foreground">{value}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </Card>
            )}

            <Card padding="md" className="bg-subtle">
              <div className="flex items-center gap-3">
                <Wallet aria-hidden="true" className="size-5 shrink-0 text-primary" strokeWidth={1.5} />
                <h3 className="font-heading text-h4 text-foreground">Info Pembayaran</h3>
              </div>
              {isLoading ? (
                <div aria-label="Memuat informasi pembayaran" className="mt-4 h-12 animate-pulse rounded-sm bg-background" />
              ) : (
                <>
                  <p className="mt-4 whitespace-pre-line break-words text-body-m text-muted-foreground">{settings?.bank_info || 'Informasi pembayaran belum tersedia.'}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Transfer DP dilakukan setelah admin mengonfirmasi jadwal Anda melalui WhatsApp atau proses booking.</p>
                  {settings?.bank_info ? (
                    <Button variant="ghost" size="sm" className="mt-3" onClick={() => void copyBankDetails()}>
                      <Copy aria-hidden="true" className="size-4" />
                      {copied ? 'Tersalin' : 'Salin'}
                    </Button>
                  ) : null}
                </>
              )}
            </Card>
          </div>
          </PublicReveal>
        </div>
      </div>
    </section>
  );
}

function ContactSkeleton() {
  return (
    <Card aria-label="Memuat informasi kontak" className="animate-pulse space-y-6">
      {Array.from({ length: 3 }, (_, index) => <div key={index} className="space-y-2"><div className="h-3 w-24 rounded-sm bg-subtle" /><div className="h-5 w-3/4 rounded-sm bg-subtle" /></div>)}
    </Card>
  );
}
