import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import {
  getAllPackages,
  createPackage,
  updatePackage,
  deletePackage,
  type TourPackageWithGalleries,
} from '../../services/packageService';
import { uploadImage } from '../../services/storageService';
import { useToast } from '../../components/admin/ToastContext';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import type { Json } from '../../types/database';
import { Badge, Button, Card, Input, Textarea } from '../../components/ui';
import { formatRupiah } from '../../lib/format';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

interface ShuttleFormState {
  title: string;
  slug: string;
  destination: string;
  price: number;
  promo_label: string;
  summary: string;
  thumbnail_url: string;
  is_active: boolean;
  facilities: string[];
}

const EMPTY_FORM: ShuttleFormState = {
  title: '',
  slug: '',
  destination: '',
  price: 0,
  promo_label: 'Antar Jemput',
  summary: '',
  thumbnail_url: '',
  is_active: true,
  facilities: ['Avanza / Innova', 'Maks. 4 Pax + 3 Koper', 'Include Driver & BBM'],
};

export const AdminShuttlePage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: packages = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'packages'],
    queryFn: getAllPackages,
  });

  const shuttles = useMemo(
    () => packages.filter((pkg) => pkg.service_type === 'shuttle'),
    [packages],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const filteredShuttles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return shuttles;
    return shuttles.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q),
    );
  }, [shuttles, searchQuery]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShuttle, setEditingShuttle] = useState<TourPackageWithGalleries | null>(null);
  const [form, setForm] = useState<ShuttleFormState>(EMPTY_FORM);
  const [newFacility, setNewFacility] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TourPackageWithGalleries | null>(null);

  const toggleMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { is_active?: boolean } }) =>
      updatePackage(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast('Status rute antar jemput diperbarui.');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePackage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast('Rute antar jemput berhasil dihapus.');
      setDeleteTarget(null);
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        service_type: 'shuttle' as const,
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        destination: form.destination.trim(),
        duration_days: 1,
        price: Number(form.price) || 0,
        discount_price: null,
        original_price: null,
        promo_label: form.promo_label.trim() || null,
        summary: form.summary.trim() || null,
        thumbnail_url: form.thumbnail_url.trim() || null,
        is_active: form.is_active,
        is_featured: false,
        itinerary: [] as unknown as Json,
        facilities: form.facilities.map((f) => f.trim()).filter(Boolean) as unknown as Json,
      };

      if (editingShuttle) {
        await updatePackage(editingShuttle.id, payload);
      } else {
        await createPackage(payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast(editingShuttle ? 'Rute antar jemput diperbarui.' : 'Rute antar jemput ditambahkan.');
      closeModal();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const openCreateModal = () => {
    setEditingShuttle(null);
    setForm(EMPTY_FORM);
    setNewFacility('');
    setIsModalOpen(true);
  };

  const openEditModal = (shuttle: TourPackageWithGalleries) => {
    setEditingShuttle(shuttle);
    const parsedFacilities = Array.isArray(shuttle.facilities)
      ? shuttle.facilities.map(String).filter(Boolean)
      : [];
    setForm({
      title: shuttle.title,
      slug: shuttle.slug,
      destination: shuttle.destination,
      price: shuttle.price,
      promo_label: shuttle.promo_label ?? 'Antar Jemput',
      summary: shuttle.summary ?? '',
      thumbnail_url: shuttle.thumbnail_url ?? '',
      is_active: shuttle.is_active,
      facilities: parsedFacilities.length > 0 ? parsedFacilities : [],
    });
    setNewFacility('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingShuttle(null);
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const { publicUrl } = await uploadImage(file, 'packages');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
      showToast('Gambar berhasil diunggah (WebP).');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah gambar', 'error');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const addFacility = () => {
    const trimmed = newFacility.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, facilities: [...prev.facilities, trimmed] }));
    setNewFacility('');
  };

  const removeFacility = (index: number) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading text-h3 text-foreground">Kelola Antar Jemput</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Tambah, edit, dan atur tarif flat rute antar jemput bandara atau stasiun.
          </p>
        </div>
        <Button onClick={openCreateModal} size="md">
          <Plus className="w-4 h-4" />
          Tambah Rute
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-border px-6 py-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari rute atau destinasi..."
              className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 bg-subtle rounded-md animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-danger-fg">Gagal memuat data rute antar jemput.</p>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>
              Coba Lagi
            </Button>
          </div>
        ) : filteredShuttles.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            {searchQuery.trim()
              ? 'Tidak ada rute antar jemput yang cocok dengan pencarian.'
              : 'Belum ada rute antar jemput. Klik "Tambah Rute" untuk membuat rute pertama.'}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-subtle text-muted-foreground text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Rute Shuttle</th>
                    <th className="px-6 py-3.5 font-medium">Rute Asal – Tujuan</th>
                    <th className="px-6 py-3.5 font-medium">Tarif Flat</th>
                    <th className="px-6 py-3.5 font-medium">Status</th>
                    <th className="px-6 py-3.5 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredShuttles.map((shuttle) => (
                    <tr key={shuttle.id} className="hover:bg-subtle">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {shuttle.thumbnail_url ? (
                            <img
                              src={shuttle.thumbnail_url}
                              alt={shuttle.title}
                              className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-subtle flex items-center justify-center text-tertiary-foreground shrink-0">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate max-w-xs">{shuttle.title}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-xs">/{shuttle.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{shuttle.destination}</td>
                      <td className="px-6 py-4 font-medium text-foreground tabular-nums">
                        {formatRupiah(shuttle.price)} <span className="text-xs font-normal text-muted-foreground">/ mobil</span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: shuttle.id,
                              updates: { is_active: !shuttle.is_active },
                            })
                          }
                          className="inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Badge variant={shuttle.is_active ? 'success' : 'neutral'}>
                            {shuttle.is_active ? (
                              <>
                                <Eye className="w-3 h-3 mr-1" />
                                Aktif
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3 mr-1" />
                                Nonaktif
                              </>
                            )}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${shuttle.title}`}
                            onClick={() => openEditModal(shuttle)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Hapus ${shuttle.title}`}
                            onClick={() => setDeleteTarget(shuttle)}
                            className="text-danger-fg hover:bg-danger-bg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-4 md:hidden">
              {filteredShuttles.map((shuttle) => (
                <article key={shuttle.id} className="rounded-md border border-border p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    {shuttle.thumbnail_url ? (
                      <img
                        src={shuttle.thumbnail_url}
                        alt={shuttle.title}
                        className="w-14 h-14 rounded-lg object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-subtle flex items-center justify-center text-tertiary-foreground shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground line-clamp-2">{shuttle.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{shuttle.destination}</p>
                      <p className="text-sm font-semibold text-foreground mt-1 tabular-nums">
                        {formatRupiah(shuttle.price)} <span className="text-xs font-normal text-muted-foreground">/ mobil</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={() =>
                        toggleMutation.mutate({
                          id: shuttle.id,
                          updates: { is_active: !shuttle.is_active },
                        })
                      }
                    >
                      <Badge variant={shuttle.is_active ? 'success' : 'neutral'}>
                        {shuttle.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </button>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEditModal(shuttle)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget(shuttle)}
                        className="text-danger-fg hover:bg-danger-bg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-surface shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-6 py-4">
              <h3 className="font-heading text-h4 text-foreground">
                {editingShuttle ? 'Edit Rute Antar Jemput' : 'Tambah Rute Antar Jemput'}
              </h3>
              <Button type="button" variant="ghost" size="sm" onClick={closeModal} aria-label="Tutup modal">
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-5 p-6"
            >
              <Input
                label="Nama Rute Shuttle"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingShuttle ? prev.slug : slugify(title),
                  }));
                }}
                placeholder="Antar Jemput Bandara Juanda (SUB) - Malang Kota"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Rute Asal – Tujuan"
                  required
                  value={form.destination}
                  onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                  placeholder="Bandara Juanda - Malang"
                />
                <Input
                  label="Harga Flat per Mobil (Rp)"
                  type="number"
                  min={0}
                  required
                  value={String(form.price)}
                  onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                  placeholder="450000"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Slug URL"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                  placeholder="antar-jemput-juanda-malang"
                />
                <Input
                  label="Label Badge (Opsional)"
                  value={form.promo_label}
                  onChange={(e) => setForm((p) => ({ ...p, promo_label: e.target.value }))}
                  placeholder="Antar Jemput"
                />
              </div>

              <Textarea
                label="Deskripsi Singkat (Opsional)"
                rows={3}
                value={form.summary}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Layanan private transfer langsung dari bandara ke alamat tujuan..."
              />

              <div>
                <label className="block text-label font-medium text-foreground mb-2">
                  Spesifikasi Unit & Layanan
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newFacility}
                    onChange={(e) => setNewFacility(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFacility();
                      }
                    }}
                    placeholder="Contoh: Avanza / Innova, Maks. 4 Pax + 3 Koper, Include Driver & BBM"
                    className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <Button type="button" variant="outline" size="md" onClick={addFacility}>
                    Tambah
                  </Button>
                </div>
                {form.facilities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.facilities.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-sm bg-subtle px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => removeFacility(idx)}
                          className="text-muted-foreground hover:text-danger-fg"
                          aria-label={`Hapus ${item}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-label font-medium text-foreground mb-2">
                  Foto Armada / Rute (WebP)
                </label>
                <div className="flex items-center gap-4">
                  {form.thumbnail_url ? (
                    <img
                      src={form.thumbnail_url}
                      alt="Preview"
                      className="w-24 h-16 rounded-lg object-cover border border-border"
                    />
                  ) : (
                    <div className="w-24 h-16 rounded-lg bg-subtle flex items-center justify-center text-tertiary-foreground border border-border">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <label className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-subtle cursor-pointer">
                    {uploadingThumb ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploadingThumb ? 'Mengunggah...' : 'Unggah Gambar'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleThumbUpload}
                      disabled={uploadingThumb}
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
                />
                Aktifkan rute ini di halaman publik
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Batal
                </Button>
                <Button type="submit" disabled={saveMutation.isPending} isLoading={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Rute'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Rute Antar Jemput"
        description={`Apakah Anda yakin ingin menghapus rute "${deleteTarget?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
};
