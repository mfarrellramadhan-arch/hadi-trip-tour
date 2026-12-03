export function formatRupiah(value: number): string {
  const amount = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);
  return `Rp ${amount}`;
}

/**
 * Format tanggal ISO (YYYY-MM-DD) menjadi teks Indonesia, mis. "3 Desember 2026".
 */
export function formatDateLong(value: string): string {
  if (!value) return '-';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatWhatsAppDisplay(value?: string): string {
  const digits = value?.replace(/\D/g, '') ?? '';
  const localNumber = digits.startsWith('62') ? digits.slice(2) : digits.startsWith('0') ? digits.slice(1) : digits;
  if (!localNumber) return 'WhatsApp belum tersedia';
  const groups = [localNumber.slice(0, 3), localNumber.slice(3, 7), localNumber.slice(7)].filter(Boolean);
  return `+62 ${groups.join(' ')}`;
}
