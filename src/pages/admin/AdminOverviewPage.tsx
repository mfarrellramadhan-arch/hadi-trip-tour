import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Map, Car, Clock, CheckCircle2, Wallet, ArrowRight } from 'lucide-react';
import { getAllPackages } from '../../services/packageService';
import { getAllBookings } from '../../services/bookingService';
import { formatRupiah } from '../../lib/format';
import { Badge, Button, Card } from '../../components/ui';

export const AdminOverviewPage: React.FC = () => {
  const { data: packages = [], isLoading: loadingPackages, isError: packagesError, refetch: refetchPackages } = useQuery({
    queryKey: ['admin', 'packages'],
    queryFn: getAllPackages,
  });

  const { data: bookings = [], isLoading: loadingBookings, isError: bookingsError, refetch: refetchBookings } = useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: getAllBookings,
  });

  const isLoading = loadingPackages || loadingBookings;

  const tourPackages = packages.filter((p) => (p.service_type || 'tour') === 'tour');
  const activePackagesCount = tourPackages.filter((p) => p.is_active).length;
  const shuttlePackages = packages.filter((p) => p.service_type === 'shuttle');
  const activeShuttleCount = shuttlePackages.filter((p) => p.is_active).length;
  const pendingBookingsCount = bookings.filter((b) => b.booking_status === 'pending').length;
  const confirmedBookingsCount = bookings.filter((b) => b.booking_status === 'confirmed').length;
  const paidRevenue = bookings
    .filter((b) => b.payment_status === 'paid')
    .reduce((sum, b) => sum + Number(b.total_price || 0), 0);

  const recentBookings = bookings.slice(0, 5);

  const stats = [
    {
      label: 'Paket Wisata Aktif',
      value: String(activePackagesCount),
      icon: Map,
      accent: 'bg-subtle text-foreground',
    },
    {
      label: 'Rute Antar Jemput',
      value: `${activeShuttleCount} / ${shuttlePackages.length} Aktif`,
      icon: Car,
      accent: 'bg-subtle text-foreground',
    },
    {
      label: 'Booking Pending',
      value: String(pendingBookingsCount),
      icon: Clock,
      accent: 'bg-warning-bg text-warning-fg',
    },
    {
      label: 'Booking Confirmed',
      value: String(confirmedBookingsCount),
      icon: CheckCircle2,
      accent: 'bg-success-bg text-success-fg',
    },
    {
      label: 'Estimasi Omzet Lunas',
      value: formatRupiah(paidRevenue),
      icon: Wallet,
      accent: 'bg-subtle text-foreground',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-h3 text-foreground">Ringkasan Operasional</h2>
        <p className="mt-1 text-body-s text-muted-foreground">
          Pantau performa paket wisata dan status pemesanan terbaru.
        </p>
      </div>

      {(packagesError || bookingsError) && (
        <Card className="flex flex-col items-start gap-3 border-danger-border bg-danger-bg" padding="md">
          <p role="alert" className="text-body-s text-danger-fg">Data dashboard gagal dimuat. Coba muat ulang.</p>
          <Button size="sm" variant="outline" onClick={() => { void refetchPackages(); void refetchBookings(); }}>Coba Lagi</Button>
        </Card>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} padding="md" className="animate-pulse">
                <div className="mb-3 h-4 w-28 rounded-sm bg-subtle" />
                <div className="h-7 w-24 rounded-sm bg-subtle" />
              </Card>
            ))
          : stats.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} padding="md" className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-caption font-medium uppercase tracking-wide text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-2 break-words text-h4 font-semibold tabular-nums text-foreground">{item.value}</p>
                  </div>
                  <div className={`flex size-11 shrink-0 items-center justify-center rounded-md ${item.accent}`}>
                    <Icon aria-hidden="true" className="w-6 h-6 shrink-0" strokeWidth={1.75} />
                  </div>
                </Card>
              );
            })}
      </div>

      {/* Recent Bookings */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">5 Pemesanan Terbaru</h2>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover"
          >
            Lihat Semua
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 bg-subtle rounded-md animate-pulse" />
            ))}
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            Belum ada data pemesanan masuk.
          </div>
        ) : (
          <>
            <div className="space-y-3 p-4 md:hidden">
              {recentBookings.map((booking) => (
                <article key={booking.id} className="rounded-md border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-caption font-semibold text-foreground">{booking.booking_code}</p>
                      <p className="mt-1 truncate text-label text-foreground">{booking.customer_name}</p>
                      <p className="text-caption text-muted-foreground">{booking.tour_packages?.title ?? 'Custom / Paket Dihapus'}</p>
                    </div>
                    <p className="shrink-0 text-body-s font-semibold tabular-nums text-foreground">{formatRupiah(booking.total_price)}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant={booking.payment_status === 'paid' ? 'success' : booking.payment_status === 'dp' ? 'info' : 'danger'}>{booking.payment_status}</Badge>
                    <Badge variant={booking.booking_status === 'pending' ? 'warning' : booking.booking_status === 'confirmed' ? 'info' : booking.booking_status === 'completed' ? 'success' : 'neutral'}>{booking.booking_status}</Badge>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-subtle text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-medium">Kode</th>
                  <th className="px-6 py-3 font-medium">Pelanggan</th>
                  <th className="px-6 py-3 font-medium">Paket</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Pembayaran</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-subtle">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-foreground">
                      {booking.booking_code}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-foreground">{booking.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{booking.customer_whatsapp}</p>
                    </td>
                    <td className="px-6 py-3.5 text-muted-foreground">
                      {booking.tour_packages?.title ?? 'Custom / Paket Dihapus'}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-foreground">
                      {formatRupiah(booking.total_price)}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant={booking.payment_status === 'paid' ? 'success' : booking.payment_status === 'dp' ? 'info' : 'danger'}>{booking.payment_status}</Badge>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant={booking.booking_status === 'pending' ? 'warning' : booking.booking_status === 'confirmed' ? 'info' : booking.booking_status === 'completed' ? 'success' : 'neutral'}>{booking.booking_status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};
