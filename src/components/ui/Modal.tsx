import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from './utils';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Deskripsi tambahan untuk pembaca layar, tanpa tampil visual. */
  screenReaderDescription?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  className?: string;
  closeLabel?: string;
  /** Cegah modal ditutup lewat tombol X, Escape, atau klik overlay (mis. saat submit). */
  disableClose?: boolean;
  /** Ganti nilai ini untuk mengembalikan posisi scroll konten ke atas. */
  resetScrollKey?: string | number;
}

const sizes: Record<ModalSize, string> = {
  sm: 'sm:max-w-[480px]',
  md: 'sm:max-w-[640px]',
  lg: 'sm:max-w-[720px]',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  screenReaderDescription,
  children,
  footer,
  size = 'md',
  className,
  closeLabel = 'Tutup dialog',
  disableClose = false,
  resetScrollKey,
}: ModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [resetScrollKey]);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !disableClose) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim data-[state=open]:animate-fadeIn motion-reduce:animate-none" />
        <Dialog.Content
          onEscapeKeyDown={(event) => {
            if (disableClose) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (disableClose) event.preventDefault();
          }}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-xl border border-border bg-surface text-foreground shadow-[var(--shadow-overlay)] outline-none opacity-0 scale-[0.98] transition-[opacity,transform] duration-200 ease-out data-[state=open]:animate-fadeIn data-[state=open]:scale-100 data-[state=open]:opacity-100 data-[state=closed]:animate-[modalFadeOut_200ms_ease-in_forwards] motion-reduce:animate-none motion-reduce:transition-none motion-reduce:transform-none sm:left-1/2 sm:right-auto sm:bottom-auto sm:top-1/2 sm:max-h-[90dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl',
            sizes[size],
            className,
          )}
        >
          <div aria-hidden="true" className="mx-auto mb-3 mt-3 h-1 w-10 rounded-full bg-border sm:hidden" />
          <header className="flex min-h-[72px] shrink-0 items-start justify-between gap-4 border-b border-border px-6 py-5">
            <div className="min-w-0">
              <Dialog.Title className="font-heading text-h4 text-foreground">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-body-s text-muted-foreground">
                  {description}
                </Dialog.Description>
              ) : null}
              {screenReaderDescription ? (
                <Dialog.Description className="sr-only">
                  {screenReaderDescription}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={closeLabel}
                disabled={disableClose}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
              </button>
            </Dialog.Close>
          </header>
          <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
          {footer ? (
            <footer className="flex min-h-20 shrink-0 flex-wrap items-center justify-end gap-3 border-t border-border bg-surface px-6 py-4">
              {footer}
            </footer>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
