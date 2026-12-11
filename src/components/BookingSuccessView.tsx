import { useEffect, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import { WhatsAppIcon } from './icons/BrandIcons';
import { Button, Card, buttonStyles } from './ui';
import { formatDateLong, formatRupiah } from '../lib/format';

export interface BookingSuccessData {
  bookingCode: string;
  customerName: string;
  packageName: string;
  departureDate: string;
  paxCount: number;
  totalPrice: number;
  whatsappUrl: string;
  whatsappMessage: string;
  bankInfo?: string;
}

interface BookingSuccessContentProps {
  data: BookingSuccessData;
}

interface BookingSuccessFooterProps {
  whatsappUrl: string;
  onClose: () => void;
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <dt className="text-body-s text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-body-s font-medium text-foreground">{children}</dd>
    </div>
  );
}

export function BookingSuccessContent({ data }: BookingSuccessContentProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.bookingCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="space-y-6" aria-label="Konfirmasi pemesanan berhasil">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-success-bg text-success-fg">
          <Check aria-hidden="true" className="w-7 h-7 shrink-0" strokeWidth={1.75} />
        </span>
        <div className="space-y-1">
          <h3 className="font-heading text-h4 text-foreground">Pesanan Berhasil Dibuat</h3>
          <p className="text-body-s text-muted-foreground">Simpan kode booking Anda.</p>
        </div>
      </div>

      <Card padding="sm" className="bg-subtle text-left">
        <p className="text-caption text-muted-foreground">Kode booking</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[20px] font-bold leading-7 tracking-wide text-foreground tabular-nums">
            {data.bookingCode}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleCopy}
            aria-label={copied ? 'Kode booking tersalin' : 'Salin kode booking'}
          >
            {copied ? (
              <Check aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Copy aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            )}
            <span aria-live="polite">{copied ? 'Tersalin' : 'Salin Kode'}</span>
          </Button>
        </div>
      </Card>

      <Card padding="none" className="text-left">
        <dl className="divide-y divide-border">
          <SummaryRow label="Nama Paket">{data.packageName}</SummaryRow>
          <SummaryRow label="Tanggal Keberangkatan">{formatDateLong(data.departureDate)}</SummaryRow>
          <SummaryRow label="Jumlah Peserta">
            <span className="tabular-nums">{data.paxCount} orang</span>
          </SummaryRow>
          <SummaryRow label="Total Harga">
            <span className="text-body-m font-semibold tabular-nums">{formatRupiah(data.totalPrice)}</span>
          </SummaryRow>
        </dl>
      </Card>

      {data.bankInfo ? (
        <Card padding="sm" className="bg-subtle text-left">
          <p className="text-label text-foreground">Informasi Pembayaran</p>
          <p className="mt-1 whitespace-pre-line break-words text-body-s text-muted-foreground">
            {data.bankInfo}
          </p>
        </Card>
      ) : null}

      <details className="group rounded-lg border border-border bg-surface text-left">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-label text-foreground transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface [&::-webkit-details-marker]:hidden">
          <span>Lihat pesan yang akan dikirim</span>
          <ChevronDown
            aria-hidden="true"
            className="w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-open:rotate-180"
            strokeWidth={1.75}
          />
        </summary>
        <div className="border-t border-border px-4 py-3">
          <p className="whitespace-pre-wrap break-words text-body-s text-muted-foreground">
            {data.whatsappMessage}
          </p>
        </div>
      </details>
    </section>
  );
}

export function BookingSuccessFooter({ whatsappUrl, onClose }: BookingSuccessFooterProps) {
  return (
    <div className="flex w-full flex-col-reverse items-center gap-3 sm:flex-row">
      <Button
        type="button"
        size="lg"
        variant="outline"
        onClick={onClose}
        className="w-full sm:w-auto sm:min-w-[110px]"
      >
        Tutup
      </Button>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonStyles({ size: 'lg', className: 'w-full sm:flex-1' })}
      >
        <WhatsAppIcon className="w-5 h-5 shrink-0" />
        Lanjut ke WhatsApp Sekarang
      </a>
    </div>
  );
}
