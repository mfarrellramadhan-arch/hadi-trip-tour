import { useEffect } from 'react';

const ROBOTS_SELECTOR = 'meta[name="robots"]';

/**
 * Menjaga tag <meta name="robots"> agar halaman admin tidak masuk indeks
 * mesin pencari. Saat komponen dilepas (kembali ke halaman publik), nilai
 * dikembalikan ke "index, follow".
 */
export function useNoindexMeta() {
  useEffect(() => {
    const existing = document.head.querySelector<HTMLMetaElement>(ROBOTS_SELECTOR);
    const meta = existing ?? document.createElement('meta');
    const created = !existing;

    if (created) {
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (created) {
        meta.remove();
      } else {
        meta.setAttribute('content', 'index, follow');
      }
    };
  }, []);
}
