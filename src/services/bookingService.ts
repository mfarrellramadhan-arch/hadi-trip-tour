import { supabase } from '../lib/supabase';
import type { Tables, TablesInsert } from '../types/database';

export type BookingRow = Tables<'bookings'>;
export type BookingInsert = TablesInsert<'bookings'>;

export type PaymentStatus = 'unpaid' | 'dp' | 'paid';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingWithPackage extends BookingRow {
  tour_packages: {
    id: string;
    title: string;
    destination: string;
    duration_days: number;
  } | null;
}

/**
 * Menghasilkan kode booking berformat TRX-YYYYMMDD-XXXX.
 * XXXX memakai alfabet/numerik tanpa karakter ambigu (0/O, 1/I).
 */
export function generateBookingCode(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randomPart = Array.from({ length: 4 }, () => {
    const index = Math.floor(Math.random() * alphabet.length);
    return alphabet[index];
  }).join('');
  return `TRX-${yyyy}${mm}${dd}-${randomPart}`;
}

/**
 * Menyimpan pemesanan publik dan mengembalikan baris booking lengkap
 * (termasuk booking_code) beserta ringkasan paket yang dipesan.
 */
export async function createPublicBooking(
  payload: Omit<BookingInsert, 'booking_code'>
): Promise<BookingWithPackage> {
  const bookingCode = generateBookingCode();
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      ...payload,
      booking_code: bookingCode,
      payment_status: payload.payment_status ?? 'unpaid',
      booking_status: payload.booking_status ?? 'pending',
    })
    .select('*, tour_packages(id, title, destination, duration_days)')
    .single();

  if (error) {
    throw new Error(`Gagal membuat pemesanan: ${error.message}`);
  }
  return data as BookingWithPackage;
}

export async function getAllBookings(): Promise<BookingWithPackage[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, tour_packages(id, title, destination, duration_days)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat data pemesanan: ${error.message}`);
  }
  return (data ?? []) as BookingWithPackage[];
}

export async function updateBookingStatus(
  id: string,
  updates: {
    payment_status?: PaymentStatus;
    booking_status?: BookingStatus;
  }
): Promise<BookingRow> {
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui status pemesanan: ${error.message}`);
  }
  return data;
}

export async function deleteBooking(id: string): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus pemesanan: ${error.message}`);
  }
}
