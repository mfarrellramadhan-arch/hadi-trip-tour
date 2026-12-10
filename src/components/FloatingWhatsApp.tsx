import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl, usePublicSettings } from '../hooks/usePublicSettings';

export function FloatingWhatsApp() {
  const { data: settings } = usePublicSettings();
  const { pathname } = useLocation();
  const isPackageDetail = pathname.startsWith('/paket/');
  const [isVisible, setIsVisible] = useState(() => typeof window !== 'undefined' && window.scrollY > 240);

  useEffect(() => {
    const updateVisibility = () => setIsVisible(window.scrollY > 240);
    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  return (
    <a
      href={getWhatsAppUrl(settings?.whatsapp_number, 'Halo Hadi Trip, saya ingin bertanya mengenai paket wisata.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi Hadi Trip melalui WhatsApp"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={`group fixed right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-[var(--shadow-overlay)] transition-all duration-300 ease-out hover:w-[164px] hover:bg-primary-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:transform-none sm:right-6 ${isPackageDetail ? 'bottom-24 lg:bottom-6' : 'bottom-6'} ${isVisible ? 'translate-y-0 opacity-100 pointer-events-auto' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      <span aria-hidden="true" className="absolute inset-0 rounded-full animate-[ping_3.5s_cubic-bezier(0,0,0.2,1)_infinite] bg-primary/20 motion-reduce:animate-none" />
      <MessageCircle aria-hidden="true" className="relative z-10 size-7 shrink-0" strokeWidth={1.5} />
      <span className="relative z-10 max-w-0 overflow-hidden whitespace-nowrap text-body-s font-semibold opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-32 group-hover:opacity-100 motion-reduce:transition-none">
        Chat WhatsApp
      </span>
    </a>
  );
}
