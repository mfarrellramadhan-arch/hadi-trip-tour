import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { cn } from './ui/utils';

const FALLBACK_IMAGE = '/images/figma/figma-public-hero.png';

interface PackageGallerySliderProps {
  photos: string[];
  altPrefix: string;
  badge?: ReactNode;
  className?: string;
  onLightboxChange?: (isOpen: boolean) => void;
}

export function PackageGallerySlider({
  photos,
  altPrefix,
  badge,
  className,
  onLightboxChange,
}: PackageGallerySliderProps) {
  const items = photos.length > 0 ? photos : [FALLBACK_IMAGE];
  const hasMultiple = items.length > 1;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = activeIndex >= items.length ? 0 : activeIndex;

  useEffect(() => {
    setActiveIndex(0);
  }, [photos]);

  const setLightbox = useCallback(
    (open: boolean) => {
      setIsLightboxOpen(open);
      onLightboxChange?.(open);
    },
    [onLightboxChange],
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setLightbox(false);
      } else if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isLightboxOpen, hasMultiple, goPrev, goNext, setLightbox]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  return (
    <div className={cn('w-full space-y-2.5', className)}>
      <div
        className="group relative w-full overflow-hidden rounded-xl border border-border bg-subtle"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label={`Perbesar foto ${safeIndex + 1} dari ${items.length}`}
          className="block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={items[safeIndex]}
            alt={`${altPrefix} - foto ${safeIndex + 1}`}
            className="aspect-[16/9] w-full rounded-xl object-cover"
            onError={(event) => {
              event.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </button>

        {badge ? <div className="pointer-events-none absolute left-4 top-4">{badge}</div> : null}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition-opacity group-hover:bg-black/70"
        >
          <ZoomIn className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        </div>

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                goPrev();
              }}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                goNext();
              }}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-caption font-medium text-white tabular-nums backdrop-blur-xs">
              {safeIndex + 1} / {items.length}
            </div>
          </>
        ) : null}
      </div>

      {hasMultiple ? (
        <div className="flex gap-2 overflow-x-auto py-1" role="tablist" aria-label="Galeri foto">
          {items.map((url, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={`${url}-${index}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Pilih foto ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  'relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isSelected
                    ? 'border-primary ring-2 ring-primary ring-offset-1 ring-offset-surface'
                    : 'border-border opacity-75 hover:opacity-100',
                )}
              >
                <img
                  src={url}
                  alt={`${altPrefix} - thumbnail ${index + 1}`}
                  className="size-full object-cover"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {isLightboxOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Pratinjau foto ${safeIndex + 1} dari ${items.length}`}
              className="pointer-events-auto fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4"
              onMouseDown={(event) => event.stopPropagation()}
              onClick={() => setLightbox(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button
                type="button"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox(false);
                }}
                aria-label="Tutup pratinjau"
                className="absolute right-4 top-4 z-20 inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </button>

              {hasMultiple ? (
                <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-white/10 px-3 py-1 text-body-s font-medium text-white tabular-nums">
                  {safeIndex + 1} / {items.length}
                </div>
              ) : null}

              <div
                className="relative z-10 flex items-center justify-center"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => event.stopPropagation()}
              >
                <img
                  src={items[safeIndex]}
                  alt={`${altPrefix} - pratinjau ${safeIndex + 1}`}
                  className="max-h-[85vh] max-w-[92vw] rounded-lg object-contain select-none"
                  onError={(event) => {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
              </div>

              {hasMultiple ? (
                <>
                  <button
                    type="button"
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      goPrev();
                    }}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6"
                  >
                    <ChevronLeft className="w-6 h-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      goNext();
                    }}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6"
                  >
                    <ChevronRight className="w-6 h-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
