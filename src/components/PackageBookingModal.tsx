import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { createPublicBooking } from '../services/bookingService';
import type { TourPackageWithGalleries } from '../services/packageService';
import { usePublicSettings, getWhatsAppUrl } from '../hooks/usePublicSettings';
import { useToast } from './admin/ToastContext';
import { Button, Card, Input, Modal, Select, Textarea } from './ui';
import {
  BookingSuccessContent,
  BookingSuccessFooter,
  type BookingSuccessData,
} from './BookingSuccessView';
import { formatDateLong, formatRupiah } from '../lib/format';

const bookingSchema = z.object({
  package_id: z.string().min(1, 'Pilih paket wisata.'),
  customer_name: z.string().trim().min(2, 'Nama minimal 2 karakter.'),
  customer_whatsapp: z.string().trim().min(8, 'Nomor WhatsApp tidak valid.'),
  pax_count: z.coerce.number().int().min(1, 'Jumlah peserta minimal 1.'),
  departure_date: z.string().min(1, 'Pilih tanggal keberangkatan.'),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

interface PackageBookingModalProps {
  packages: TourPackageWithGalleries[];
  selectedPackage: TourPackageWithGalleries | null;
  onClose: () => void;
}

export function PackageBookingModal({ packages, selectedPackage, onClose }: PackageBookingModalProps) {
  const { data: settings } = usePublicSettings();
  const { showToast } = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const form = useForm<z.input<typeof bookingSchema>, unknown, BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      package_id: selectedPackage?.id ?? '',
      customer_name: '',
      customer_whatsapp: '',
      pax_count: 1,
      departure_date: today,
      notes: '',
    },
  });
  const [successData, setSuccessData] = useState<BookingSuccessData | null>(null);

  const selectedId = form.watch('package_id');
  const paxCount = Number(form.watch('pax_count') || 1);
  const currentPackage = packages.find((item) => item.id === selectedId) ?? selectedPackage;
  const unitPrice = currentPackage?.discount_price ?? currentPackage?.price ?? 0;
  const totalPrice = unitPrice * paxCount;

  const bookingMutation = useMutation({
    mutationFn: createPublicBooking,
    onSuccess: (booking, variables) => {
      const bookedPackage =
        booking.tour_packages ?? packages.find((item) => item.id === variables.package_id) ?? currentPackage;
      const packageName = bookedPackage?.title ?? 'Paket wisata';
      const message = [
        'Halo Hadi Trip, saya ingin mengonfirmasi pemesanan paket wisata.',
        `Nama pemesan: ${variables.customer_name}`,
        `Kode booking: ${booking.booking_code}`,
        `Paket: ${packageName}`,
        `Jumlah peserta: ${variables.pax_count ?? 1} orang`,
        `Tanggal keberangkatan: ${formatDateLong(variables.departure_date)}`,
        `Estimasi total biaya: ${formatRupiah(variables.total_price)}`,
      ].join('\n');

      setSuccessData({
        bookingCode: booking.booking_code,
        customerName: variables.customer_name,
        packageName,
        departureDate: variables.departure_date,
        paxCount: variables.pax_count ?? 1,
        totalPrice: variables.total_price,
        whatsappUrl: getWhatsAppUrl(settings?.whatsapp_number, message),
        whatsappMessage: message,
        bankInfo: settings?.bank_info || undefined,
      });
      showToast(`Pemesanan berhasil dicatat. Kode booking: ${booking.booking_code}`);
    },
    onError: (error) => {
      showToast(error instanceof Error ? error.message : 'Gagal mencatat pemesanan.', 'error');
    },
  });

  const isPending = bookingMutation.isPending;

  useEffect(() => {
    if (!selectedPackage) return;
    form.setValue('package_id', selectedPackage.id);
    setSuccessData(null);
  }, [selectedPackage, form]);

  const handleClose = () => {
    if (isPending) return;
    setSuccessData(null);
    bookingMutation.reset();
    form.reset({
      package_id: selectedPackage?.id ?? '',
      customer_name: '',
      customer_whatsapp: '',
      pax_count: 1,
      departure_date: today,
      notes: '',
    });
    onClose();
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await bookingMutation.mutateAsync({
        package_id: values.package_id,
        customer_name: values.customer_name.trim(),
        customer_whatsapp: values.customer_whatsapp.trim(),
        pax_count: values.pax_count,
        departure_date: values.departure_date,
        notes: values.notes?.trim() || null,
        total_price: totalPrice,
      });
    } catch {
      // Error sudah ditangani oleh onError pada mutation (toast) dan form tetap terbuka.
    }
  });

  if (!selectedPackage) return null;

  const fieldErrors = form.formState.errors;
  const isSuccess = successData !== null;
  const packageOptions = packages.map((item) => ({ value: item.id, label: `${item.title} · ${item.destination}` }));

  const footer = isSuccess ? (
    <BookingSuccessFooter whatsappUrl={successData.whatsappUrl} onClose={handleClose} />
  ) : (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-caption text-muted-foreground">Estimasi total · {paxCount} peserta</p>
        <p className="font-body text-[20px] font-bold leading-7 text-foreground tabular-nums">{formatRupiah(totalPrice)}</p>
      </div>
      <Button type="submit" form="tour-booking-form" size="md" className="sm:h-[52px] sm:px-7" isLoading={isPending}>
        {isPending ? 'Memproses...' : <><span className="sm:hidden">Lanjut ke WhatsApp</span><span className="hidden sm:inline">Simpan &amp; lanjut ke WhatsApp</span></>}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={Boolean(selectedPackage)}
      onClose={handleClose}
      title={isSuccess ? 'Konfirmasi pemesanan' : 'Pesan paket wisata'}
      description={isSuccess ? undefined : selectedPackage.title}
      screenReaderDescription={isSuccess ? 'Pemesanan berhasil dibuat. Simpan kode booking Anda.' : undefined}
      size="sm"
      closeLabel="Tutup form pemesanan"
      disableClose={isPending}
      resetScrollKey={isSuccess ? 'success' : 'form'}
      footer={footer}
    >
      {isSuccess ? (
        <BookingSuccessContent data={successData} />
      ) : (
        <form id="tour-booking-form" onSubmit={onSubmit} className="space-y-5">
          {Object.keys(fieldErrors).length > 0 ? (
            <div role="alert" className="rounded-md border border-danger-border bg-danger-bg p-4 text-body-s text-danger-fg">
              Periksa kembali isian yang ditandai sebelum melanjutkan pemesanan.
            </div>
          ) : null}
          <fieldset disabled={isPending} className="space-y-5 disabled:opacity-70">
            <Controller
              control={form.control}
              name="package_id"
              render={({ field }) => (
                <Select
                  id="booking-package"
                  label="Paket wisata"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={packageOptions}
                  disabled={isPending}
                  error={fieldErrors.package_id?.message}
                />
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="customer-name"
                label="Nama lengkap"
                placeholder="Nama pemesan"
                autoComplete="name"
                disabled={isPending}
                {...form.register('customer_name')}
                error={fieldErrors.customer_name?.message}
              />
              <Controller
                control={form.control}
                name="customer_whatsapp"
                render={({ field }) => (
                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor="customer-whatsapp" className="text-label text-foreground">Nomor WhatsApp</label>
                    <div className="flex min-w-0">
                      <span aria-hidden="true" className="inline-flex h-12 shrink-0 items-center rounded-l-md border border-r-0 border-border bg-subtle px-4 text-body-m text-muted-foreground">+62</span>
                      <Input
                        id="customer-whatsapp"
                        type="tel"
                        inputMode="tel"
                        placeholder="8123456789"
                        autoComplete="tel-national"
                        wrapperClassName="min-w-0 flex-1"
                        className="rounded-l-none"
                        disabled={isPending}
                        value={field.value?.replace(/^\+62/, '') ?? ''}
                        onChange={(event) => {
                          const number = event.target.value.replace(/^\+?62/, '').replace(/^0/, '');
                          field.onChange(`+62${number}`);
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        error={fieldErrors.customer_whatsapp?.message}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="pax_count"
                render={({ field }) => (
                  <div className="flex min-w-0 flex-col gap-2">
                    <label htmlFor="pax-count" className="text-label text-foreground">Jumlah peserta</label>
                    <div className="flex min-w-0 items-center gap-2">
                      <Button
                        type="button"
                        aria-label="Kurangi jumlah peserta"
                        variant="outline"
                        className="size-11 p-0"
                        disabled={Number(field.value) <= 1 || isPending}
                        onClick={() => field.onChange(Math.max(1, Number(field.value) - 1))}
                      >
                        −
                      </Button>
                      <Input
                        id="pax-count"
                        type="number"
                        min="1"
                        inputMode="numeric"
                        wrapperClassName="min-w-0 flex-1"
                        className="h-11 text-center"
                        disabled={isPending}
                        value={field.value == null ? 1 : String(field.value)}
                        onChange={(event) => field.onChange(event.target.value)}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        error={fieldErrors.pax_count?.message}
                      />
                      <Button
                        type="button"
                        aria-label="Tambah jumlah peserta"
                        variant="outline"
                        className="size-11 p-0"
                        disabled={isPending}
                        onClick={() => field.onChange(Number(field.value) + 1)}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                )}
              />
              <Input
                id="departure-date"
                type="date"
                min={today}
                label="Tanggal keberangkatan"
                disabled={isPending}
                {...form.register('departure_date')}
                error={fieldErrors.departure_date?.message}
              />
            </div>
            <Textarea
              id="booking-notes"
              label="Catatan perjalanan (opsional)"
              placeholder="Ceritakan kebutuhan khusus Anda"
              rows={3}
              disabled={isPending}
              {...form.register('notes')}
            />
            <Card padding="sm" className="flex flex-wrap items-end justify-between gap-2 bg-subtle sm:hidden">
              <div>
                <p className="text-caption text-muted-foreground">Harga per orang</p>
                <p className="text-body-m font-semibold text-foreground tabular-nums">{formatRupiah(unitPrice)}</p>
              </div>
              <p className="text-caption text-muted-foreground">Total diperbarui otomatis</p>
            </Card>
          </fieldset>
        </form>
      )}
    </Modal>
  );
}
