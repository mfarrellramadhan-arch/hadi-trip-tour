import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Eye, Trash2, X } from 'lucide-react';
import {
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
  type BookingWithPackage,
  type PaymentStatus,
  type BookingStatus,
} from '../../services/bookingService';
import { useToast } from '../../components/admin/ToastContext';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { Badge, Button, Card, Input, Select } from '../../components/ui';
import { formatRupiah } from '../../lib/format';

export const AdminBookingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: bookings = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: getAllBookings,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<BookingWithPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BookingWithPackage | null>(null);

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: { payment_status?: PaymentStatus; booking_status?: BookingStatus };
    }) => updateBookingStatus(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      showToast('Status pemesanan diperbarui.');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      showToast('Data pemesanan dihapus.');
      setDeleteTarget(null);
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.booking_status === statusFilter;
      const matchesSearch =
        !q ||
        b.customer_name.toLowerCase().includes(q) ||
        b.booking_code.toLowerCase().includes(q) ||
        b.customer_whatsapp.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-h3 text-foreground">Pemesanan Masuk</h2>
        <p className="mt-1 text-body-s text-muted-foreground">
          Kelola status pembayaran dan konfirmasi jadwal keberangkatan pelanggan.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-tertiary-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="search"
            aria-label="Cari pemesanan"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, kode booking, atau WhatsApp..."
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
          aria-label="Filter status pemesanan"
          wrapperClassName="w-full sm:w-56"
          options={[
            { value: 'all', label: 'Semua Status' },
            { value: 'pending', label: 'Pending' },
            { value: 'confirmed', label: 'Dikonfirmasi' },
            { value: 'completed', label: 'Selesai' },
            { value: 'cancelled', label: 'Dibatalkan' },
          ]}
        />
      </div>

      {/* Table */}
      <Card padding="none" className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 bg-subtle rounded-md animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <p role="alert" className="text-body-s text-danger-fg">Pemesanan gagal dimuat.</p>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba Lagi</Button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            Tidak ada pemesanan yang sesuai filter.
          </div>
        ) : (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-subtle text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Kode</th>
                  <th className="px-6 py-3.5 font-medium">Pelanggan</th>
                  <th className="px-6 py-3.5 font-medium">Paket &amp; Tanggal</th>
                  <th className="px-6 py-3.5 font-medium">Total</th>
                  <th className="px-6 py-3.5 font-medium">Pembayaran</th>
                  <th className="px-6 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-subtle">
                    <td className="px-6 py-4 font-mono text-xs font-medium text-foreground">
                      {b.booking_code}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">{b.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{b.customer_whatsapp}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-foreground">{b.tour_packages?.title ?? 'Custom Tour'}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.departure_date} • {b.pax_count} Pax
                      </p>
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">
                      {formatRupiah(b.total_price)}
                    </td>
                    <td className="px-6 py-4">
                      <Select
                        value={b.payment_status}
                        aria-label={`Status pembayaran ${b.booking_code}`}
                        onValueChange={(value) => statusMutation.mutate({ id: b.id, updates: { payment_status: value as PaymentStatus } })}
                        options={[
                          { value: 'unpaid', label: 'Belum Bayar' },
                          { value: 'dp', label: 'DP' },
                          { value: 'paid', label: 'Lunas' },
                        ]}
                        className="h-9 px-2 text-body-s"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <Select
                        value={b.booking_status}
                        aria-label={`Status pemesanan ${b.booking_code}`}
                        onValueChange={(value) => statusMutation.mutate({ id: b.id, updates: { booking_status: value as BookingStatus } })}
                        options={[
                          { value: 'pending', label: 'Pending' },
                          { value: 'confirmed', label: 'Dikonfirmasi' },
                          { value: 'completed', label: 'Selesai' },
                          { value: 'cancelled', label: 'Dibatalkan' },
                        ]}
                        className="h-9 px-2 text-body-s"
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="p-2 rounded-lg text-muted-foreground hover:bg-subtle cursor-pointer"
                          title="Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          className="p-2 rounded-lg text-destructive hover:bg-danger-bg cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-4 md:hidden">
            {filteredBookings.map((b) => (
              <article key={b.id} className="rounded-lg border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-caption font-semibold text-foreground">{b.booking_code}</p>
                    <p className="mt-1 truncate text-label text-foreground">{b.customer_name}</p>
                    <p className="text-caption text-muted-foreground">{b.tour_packages?.title ?? 'Custom Tour'}</p>
                    <p className="mt-1 text-caption text-muted-foreground">{b.departure_date} · {b.pax_count} Pax</p>
                  </div>
                  <p className="shrink-0 text-body-s font-semibold tabular-nums text-foreground">{formatRupiah(b.total_price)}</p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Select value={b.payment_status} aria-label={`Status pembayaran ${b.booking_code}`} onValueChange={(value) => statusMutation.mutate({ id: b.id, updates: { payment_status: value as PaymentStatus } })} options={[{ value: 'unpaid', label: 'Belum Bayar' }, { value: 'dp', label: 'DP' }, { value: 'paid', label: 'Lunas' }]} className="h-10 px-3 text-body-s" />
                  <Select value={b.booking_status} aria-label={`Status pemesanan ${b.booking_code}`} onValueChange={(value) => statusMutation.mutate({ id: b.id, updates: { booking_status: value as BookingStatus } })} options={[{ value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Dikonfirmasi' }, { value: 'completed', label: 'Selesai' }, { value: 'cancelled', label: 'Dibatalkan' }]} className="h-10 px-3 text-body-s" />
                </div>
                <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="outline" onClick={() => setSelectedBooking(b)}><Eye aria-hidden="true" className="size-4" />Detail</Button>
                  <Button size="sm" variant="destructive" aria-label={`Hapus pemesanan ${b.booking_code}`} onClick={() => setDeleteTarget(b)}><Trash2 aria-hidden="true" className="size-4" /></Button>
                </div>
              </article>
            ))}
          </div>
          </>
        )}
      </Card>

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-scrim sm:items-center sm:p-4">
          <Card padding="md" className="w-full max-w-lg space-y-4 rounded-t-xl shadow-[var(--shadow-overlay)] sm:rounded-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="text-xs font-mono text-primary">
                  {selectedBooking.booking_code}
                </span>
                <h3 className="text-lg font-serif font-semibold text-foreground">
                  Detail Pemesanan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Tutup detail pemesanan"
                className="flex size-11 items-center justify-center rounded-md text-tertiary-foreground hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-tertiary-foreground">Nama Pelanggan</p>
                <p className="font-medium text-foreground">{selectedBooking.customer_name}</p>
              </div>
              <div>
                <p className="text-xs text-tertiary-foreground">WhatsApp</p>
                <p className="font-medium text-foreground">{selectedBooking.customer_whatsapp}</p>
              </div>
              <div>
                <p className="text-xs text-tertiary-foreground">Paket Wisata</p>
                <p className="font-medium text-foreground">
                  {selectedBooking.tour_packages?.title ?? 'Custom Tour'}
                </p>
              </div>
              <div>
                <p className="text-xs text-tertiary-foreground">Tanggal &amp; Jumlah Peserta</p>
                <p className="font-medium text-foreground">
                  {selectedBooking.departure_date} ({selectedBooking.pax_count} Pax)
                </p>
              </div>
              <div>
                <p className="text-xs text-tertiary-foreground">Total Harga</p>
                <p className="font-semibold text-foreground">
                  {formatRupiah(selectedBooking.total_price)}
                </p>
              </div>
              <div>
                <p className="text-xs text-tertiary-foreground">Status</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={selectedBooking.booking_status === 'pending' ? 'warning' : selectedBooking.booking_status === 'confirmed' ? 'info' : selectedBooking.booking_status === 'completed' ? 'success' : 'neutral'}>{selectedBooking.booking_status}</Badge>
                  <Badge variant={selectedBooking.payment_status === 'paid' ? 'success' : selectedBooking.payment_status === 'dp' ? 'info' : 'danger'}>{selectedBooking.payment_status}</Badge>
                </div>
              </div>
            </div>

            {selectedBooking.notes && (
              <div className="rounded-md bg-subtle p-3 text-body-s text-muted-foreground">
                <p className="mb-1 text-caption font-medium text-tertiary-foreground">Catatan:</p>
                {selectedBooking.notes}
              </div>
            )}
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pemesanan?"
        description={`Data pemesanan ${deleteTarget?.booking_code ?? ''} akan dihapus permanen.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
