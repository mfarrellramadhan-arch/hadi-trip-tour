import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { formatWhatsAppDisplay } from '../lib/format';

const footerLinks = [
  { label: 'Paket', href: '#paket-wisata' },
  { label: 'Mengapa Kami', href: '#keunggulan' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Testimoni', href: '#testimoni' },
  { label: 'Kontak', href: '#kontak' },
];

export function Footer() {
  const { data: settings, isLoading, isError } = usePublicSettings();
  const whatsappUrl = getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin bertanya mengenai perjalanan wisata.');
  const mutedLink = 'text-body-s text-primary-foreground/70 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground';

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-[1280px] px-5 pb-8 pt-16 md:px-8 md:pt-16 xl:px-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.2fr_0.8fr] lg:gap-8">
          <div className="space-y-3">
            <a href="#beranda" className="inline-flex font-heading text-xl font-bold leading-7 text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground">Hadi Trip</a>
            <p className="max-w-xs text-body-s text-primary-foreground/70">Paket wisata dengan itinerary jelas, harga transparan, dan konsultasi gratis sebelum Anda memesan.</p>
          </div>
          <nav aria-label="Navigasi footer" className="space-y-4">
            <h3 className="text-label text-primary-foreground">Navigasi</h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => <li key={link.href}><a className={mutedLink} href={link.href}>{link.label}</a></li>)}
            </ul>
          </nav>
          <div className="space-y-4">
            <h3 className="text-label text-primary-foreground">Kontak</h3>
            {isLoading ? (
              <div aria-label="Memuat informasi kontak" className="space-y-2"><div className="h-4 w-36 animate-pulse rounded-sm bg-primary-foreground/15" /><div className="h-10 w-full max-w-xs animate-pulse rounded-sm bg-primary-foreground/15" /></div>
            ) : isError ? (
              <p className="text-body-s text-primary-foreground/70">Informasi kontak belum dapat dimuat.</p>
            ) : (
              <div className="space-y-2">
                <a className={mutedLink} href={whatsappUrl} target="_blank" rel="noopener noreferrer">{formatWhatsAppDisplay(settings?.whatsapp_number)}</a>
                <p className="whitespace-pre-line break-words text-body-s text-primary-foreground/70">{settings?.office_address || 'Alamat kantor belum tersedia.'}</p>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <h3 className="text-label text-primary-foreground">Sosial</h3>
            {settings?.instagram_url ? (
              <a className={mutedLink} href={settings.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a>
            ) : isLoading ? (
              <span aria-label="Memuat informasi sosial" className="inline-block h-4 w-24 animate-pulse rounded-sm bg-primary-foreground/15" />
            ) : (
              <span className="text-body-s text-primary-foreground/70">Belum tersedia</span>
            )}
          </div>
        </div>

        <div className="mt-12 border-t border-primary-foreground/15 pt-6">
          <p className="text-caption text-primary-foreground/70">© 2026 Hadi Trip. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
