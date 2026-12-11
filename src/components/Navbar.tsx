import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WhatsAppIcon } from './icons/BrandIcons';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { Button } from './ui';

const links = [
  { label: 'Paket', href: '/#paket-wisata' },
  { label: 'Antar Jemput', href: '/#antar-jemput' },
  { label: 'Mengapa Kami', href: '/#keunggulan' },
  { label: 'Galeri', href: '/#galeri' },
  { label: 'Testimoni', href: '/#testimoni' },
  { label: 'Kontak', href: '/#kontak' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: settings } = usePublicSettings();

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);
  const whatsappUrl = getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin bertanya mengenai paket wisata.');

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`sticky top-0 z-40 bg-background transition-[border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${isScrolled ? 'border-b border-border shadow-xs' : 'border-b border-transparent shadow-none'}`}>
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 md:h-20 md:px-8 xl:px-20">
        <a href="/" aria-label="Hadi Trip, kembali ke beranda" className="cursor-pointer font-heading text-xl font-bold leading-7 text-primary transition-colors hover:text-primary-hover active:text-primary-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Hadi Trip
        </a>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 lg:flex">
          {links.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={`cursor-pointer text-body-s font-medium transition-colors hover:text-primary active:text-primary-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${index === 0 ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden lg:block">
          <Button size="md" onClick={() => window.open(whatsappUrl, '_blank', 'noopener,noreferrer')}>
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            Chat WhatsApp
          </Button>
        </div>
        <Button
          aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          aria-expanded={menuOpen}
          className="lg:hidden"
          variant="outline"
          size="icon"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X aria-hidden="true" className="w-5 h-5 shrink-0 text-foreground" strokeWidth={1.75} />
          ) : (
            <Menu aria-hidden="true" className="w-5 h-5 shrink-0 text-foreground" strokeWidth={1.75} />
          )}
        </Button>
      </div>
      {menuOpen ? (
        <nav aria-label="Navigasi mobile" className="border-t border-border bg-surface px-5 py-4 lg:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 md:px-3">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu} className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-body-m font-medium text-foreground transition-colors hover:bg-subtle active:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {link.label}
              </a>
            ))}
            <Button className="mt-3 w-full" onClick={() => { closeMenu(); window.open(whatsappUrl, '_blank', 'noopener,noreferrer'); }}>
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              Chat WhatsApp
            </Button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
