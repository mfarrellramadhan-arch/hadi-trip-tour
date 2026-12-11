import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getAllPackages,
  createPackage,
  updatePackage,
  deletePackage,
  addPackageGalleries,
  deletePackageGallery,
  type TourPackageWithGalleries,
  type ItineraryDay,
  type PackageFacilities,
} from '../../services/packageService';
import { uploadImage, deleteImage } from '../../services/storageService';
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

interface PackageFormState {
  service_type: 'tour' | 'shuttle';
  title: string;
  slug: string;
  destination: string;
  duration_days: number;
  price: number;
  discount_price: string;
  original_price: string;
  promo_label: string;
  summary: string;
  thumbnail_url: string;
  is_active: boolean;
  is_featured: boolean;
  itinerary: ItineraryDay[];
  facilities: PackageFacilities;
}

const EMPTY_FORM: PackageFormState = {
  service_type: 'tour',
  title: '',
  slug: '',
  destination: '',
  duration_days: 3,
  price: 0,
  discount_price: '',
  original_price: '',
  promo_label: '',
  summary: '',
  thumbnail_url: '',
  is_active: true,
  is_featured: false,
  itinerary: [{ day: 1, title: 'Hari 1: Kedatangan', activities: ['Penjemputan di bandara'] }],
  facilities: { include: ['Transportasi AC', 'Driver & BBM'], exclude: ['Tiket pesawat'] },
};

export const AdminPackagesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: packages = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'packages'],
    queryFn: getAllPackages,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const tourPackages = packages.filter((pkg) => (pkg.service_type || 'tour') === 'tour');
  const [editingPkg, setEditingPkg] = useState<TourPackageWithGalleries | null>(null);
  const [form, setForm] = useState<PackageFormState>(EMPTY_FORM);
  const [pendingGalleryUrls, setPendingGalleryUrls] = useState<string[]>([]);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TourPackageWithGalleries | null>(null);

  const toggleMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { is_active?: boolean; is_featured?: boolean } }) =>
      updatePackage(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast('Status paket diperbarui.');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePackage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast('Paket wisata berhasil dihapus.');
      setDeleteTarget(null);
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        service_type: form.service_type,
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        destination: form.destination.trim(),
        duration_days: Number(form.duration_days) || 1,
        price: Number(form.price) || 0,
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        original_price: form.original_price ? Number(form.original_price) : null,
        promo_label: form.promo_label.trim() || null,
        summary: form.summary.trim() || null,
        thumbnail_url: form.thumbnail_url || null,
        is_active: form.is_active,
        is_featured: form.is_featured,
        itinerary: form.itinerary as unknown as Json,
        facilities: form.facilities as unknown as Json,
      };

      if (editingPkg) {
        await updatePackage(editingPkg.id, payload);
        if (pendingGalleryUrls.length > 0) {
          await addPackageGalleries(editingPkg.id, pendingGalleryUrls);
        }
      } else {
        await createPackage(payload, pendingGalleryUrls);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      showToast(editingPkg ? 'Paket berhasil diperbarui.' : 'Paket baru berhasil ditambahkan.');
      closeModal();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const openCreateModal = () => {
    setEditingPkg(null);
    setForm(EMPTY_FORM);
    setPendingGalleryUrls([]);
    setIsModalOpen(true);
  };

  const openEditModal = (pkg: TourPackageWithGalleries) => {
    setEditingPkg(pkg);
    const parsedItinerary = Array.isArray(pkg.itinerary)
      ? (pkg.itinerary as unknown as ItineraryDay[])
      : [];
    const parsedFacilities =
      pkg.facilities && typeof pkg.facilities === 'object' && !Array.isArray(pkg.facilities)
        ? (pkg.facilities as unknown as PackageFacilities)
        : { include: [], exclude: [] };

    setForm({
      service_type: pkg.service_type || 'tour',
      title: pkg.title,
      slug: pkg.slug,
      destination: pkg.destination,
      duration_days: pkg.duration_days,
      price: pkg.price,
      discount_price: pkg.discount_price ? String(pkg.discount_price) : '',
      original_price: pkg.original_price != null ? String(pkg.original_price) : '',
      promo_label: pkg.promo_label ?? '',
      summary: pkg.summary ?? '',
      thumbnail_url: pkg.thumbnail_url ?? '',
      is_active: pkg.is_active,
      is_featured: pkg.is_featured,
      itinerary: parsedItinerary.length > 0 ? parsedItinerary : EMPTY_FORM.itinerary,
      facilities: {
        include: Array.isArray(parsedFacilities.include) ? parsedFacilities.include : [],
        exclude: Array.isArray(parsedFacilities.exclude) ? parsedFacilities.exclude : [],
      },
    });
    setPendingGalleryUrls([]);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPkg(null);
    setPendingGalleryUrls([]);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const { publicUrl } = await uploadImage(file, 'packages/thumbnails');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
      showToast('Thumbnail berhasil diunggah (WebP).');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah thumbnail', 'error');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploaded = await Promise.all(
        files.map((file) => uploadImage(file, 'packages/galleries'))
      );
      setPendingGalleryUrls((prev) => [...prev, ...uploaded.map((u) => u.publicUrl)]);
      showToast(`${uploaded.length} foto galeri berhasil diunggah.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah galeri', 'error');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleRemoveExistingGallery = async (galleryId: string, imageUrl: string) => {
    try {
      await deletePackageGallery(galleryId);
      await deleteImage(imageUrl);
      queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      if (editingPkg) {
        setEditingPkg({
          ...editingPkg,
          package_galleries: editingPkg.package_galleries.filter((g) => g.id !== galleryId),
        });
      }
      showToast('Foto galeri dihapus.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus foto', 'error');
    }
  };

  // Itinerary helpers
  const addItineraryDay = () => {
    setForm((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day: prev.itinerary.length + 1, title: `Hari ${prev.itinerary.length + 1}`, activities: [''] },
      ],
    }));
  };

  const removeItineraryDay = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary
        .filter((_, i) => i !== idx)
        .map((item, i) => ({ ...item, day: i + 1 })),
    }));
  };

  const updateItineraryTitle = (idx: number, title: string) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) => (i === idx ? { ...item, title } : item)),
    }));
  };

  const addActivity = (dayIdx: number) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) =>
        i === dayIdx ? { ...item, activities: [...item.activities, ''] } : item
      ),
    }));
  };

  const updateActivity = (dayIdx: number, actIdx: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) =>
        i === dayIdx
          ? {
              ...item,
              activities: item.activities.map((a, j) => (j === actIdx ? value : a)),
            }
          : item
      ),
    }));
  };

  const removeActivity = (dayIdx: number, actIdx: number) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) =>
        i === dayIdx
          ? { ...item, activities: item.activities.filter((_, j) => j !== actIdx) }
          : item
      ),
    }));
  };

  // Facilities helpers
  const addFacility = (type: 'include' | 'exclude') => {
    setForm((prev) => ({
      ...prev,
      facilities: {
        ...prev.facilities,
        [type]: [...prev.facilities[type], ''],
      },
    }));
  };

  const updateFacility = (type: 'include' | 'exclude', idx: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      facilities: {
        ...prev.facilities,
        [type]: prev.facilities[type].map((item, i) => (i === idx ? value : item)),
      },
    }));
  };

  const removeFacility = (type: 'include' | 'exclude', idx: number) => {
    setForm((prev) => ({
      ...prev,
      facilities: {
        ...prev.facilities,
        [type]: prev.facilities[type].filter((_, i) => i !== idx),
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading text-h3 text-foreground">Kelola Paket</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola daftar paket tour, itinerary, fasilitas, dan galeri foto.
          </p>
        </div>
        <Button type="button" onClick={openCreateModal}>
          <Plus aria-hidden="true" className="size-4" />
          Tambah Paket
        </Button>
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
            <p role="alert" className="text-body-s text-danger-fg">Paket wisata gagal dimuat.</p>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba Lagi</Button>
          </div>
        ) : packages.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-muted-foreground">Belum ada paket wisata yang ditambahkan.</p>
          </div>
        ) : (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-subtle text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Paket</th>
                  <th className="px-6 py-3.5 font-medium">Destinasi</th>
                  <th className="px-6 py-3.5 font-medium">Durasi</th>
                  <th className="px-6 py-3.5 font-medium">Harga</th>
                  <th className="px-6 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tourPackages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-subtle">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {pkg.thumbnail_url ? (
                          <img
                            src={pkg.thumbnail_url}
                            alt={pkg.title}
                            className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-subtle flex items-center justify-center text-tertiary-foreground shrink-0">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-foreground">{pkg.title}</p>
                            <Badge variant="default">
                              {pkg.service_type === 'shuttle' ? 'Shuttle' : 'Paket Wisata'}
                            </Badge>
                          </div>
                          <p className="text-xs text-tertiary-foreground font-mono">{pkg.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{pkg.destination}</td>
                    <td className="px-6 py-4 text-muted-foreground">{pkg.duration_days} Hari</td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">
                        {formatRupiah(pkg.discount_price ?? pkg.price)}
                      </p>
                      {pkg.discount_price && (
                        <p className="text-xs text-tertiary-foreground line-through">
                          {formatRupiah(pkg.price)}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: pkg.id,
                              updates: { is_active: !pkg.is_active },
                            })
                          }
                          title={pkg.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-pill text-xs font-medium cursor-pointer ${
                            pkg.is_active
                              ? 'bg-success-bg text-success-fg'
                              : 'bg-subtle text-muted-foreground'
                          }`}
                        >
                          {pkg.is_active ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                          {pkg.is_active ? 'Aktif' : 'Draft'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: pkg.id,
                              updates: { is_featured: !pkg.is_featured },
                            })
                          }
                          title="Toggle Unggulan"
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            pkg.is_featured
                              ? 'bg-warning-bg text-warm-foreground'
                              : 'text-disabled-foreground hover:text-muted-foreground'
                          }`}
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(pkg)}
                          className="p-2 rounded-lg text-muted-foreground hover:bg-subtle cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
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
            {packages.map((pkg) => (
              <article key={pkg.id} className="rounded-lg border border-border p-4">
                <div className="flex items-start gap-3">
                  {pkg.thumbnail_url ? (
                    <img src={pkg.thumbnail_url} alt={pkg.title} className="size-14 shrink-0 rounded-sm border border-border object-cover" />
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-subtle text-tertiary-foreground"><ImageIcon aria-hidden="true" className="size-5" /></div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-label text-foreground">{pkg.title}</h3>
                    <p className="mt-1 text-caption text-muted-foreground">{pkg.destination} · {pkg.duration_days} Hari</p>
                    <p className="mt-2 text-label tabular-nums text-foreground">{formatRupiah(pkg.discount_price ?? pkg.price)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant={pkg.is_active ? 'success' : 'neutral'}>{pkg.is_active ? 'Aktif' : 'Draft'}</Badge>
                      {pkg.is_featured && <Badge variant="featured">Unggulan</Badge>}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="ghost" onClick={() => toggleMutation.mutate({ id: pkg.id, updates: { is_active: !pkg.is_active } })}>{pkg.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
                  <Button size="sm" variant="ghost" aria-label={pkg.is_featured ? `Hapus unggulan ${pkg.title}` : `Jadikan unggulan ${pkg.title}`} className={pkg.is_featured ? 'bg-warm text-warm-foreground' : 'text-muted-foreground'} onClick={() => toggleMutation.mutate({ id: pkg.id, updates: { is_featured: !pkg.is_featured } })}><Star aria-hidden="true" className="size-4" /></Button>
                  <Button size="sm" variant="ghost" aria-label={`Edit ${pkg.title}`} onClick={() => openEditModal(pkg)}><Pencil aria-hidden="true" className="size-4" /></Button>
                  <Button size="sm" variant="destructive" aria-label={`Hapus ${pkg.title}`} onClick={() => setDeleteTarget(pkg)}><Trash2 aria-hidden="true" className="size-4" /></Button>
                </div>
              </article>
            ))}
          </div>
          </>
        )}
      </Card>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-scrim sm:items-center sm:p-4">
          <div className="flex max-h-[90dvh] w-full max-w-[720px] flex-col rounded-t-xl border border-border bg-surface shadow-[var(--shadow-overlay)] sm:rounded-xl">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold text-foreground">
                {editingPkg ? 'Edit Paket Wisata' : 'Tambah Paket Wisata Baru'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup formulir paket"
                className="flex size-11 items-center justify-center rounded-md text-tertiary-foreground hover:bg-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Jenis Layanan */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">
                  Jenis Layanan *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { value: 'tour', label: 'Paket Wisata' },
                    { value: 'shuttle', label: 'Antar Jemput / Shuttle' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          service_type: opt.value,
                          duration_days: opt.value === 'shuttle' ? 1 : prev.duration_days,
                          itinerary: opt.value === 'shuttle' && !editingPkg ? [] : prev.itinerary,
                        }))
                      }
                      className={`rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                        form.service_type === opt.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label={form.service_type === 'shuttle' ? 'Nama Rute Shuttle *' : 'Judul Paket *'}
                  placeholder={form.service_type === 'shuttle' ? 'Antar Jemput Bandara Juanda - Malang Kota' : undefined}
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: editingPkg ? prev.slug : slugify(e.target.value),
                    }))
                  }
                />
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Slug URL</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-md border border-border text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Destinasi *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm((prev) => ({ ...prev, destination: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Durasi (Hari) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.duration_days}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, duration_days: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    {form.service_type === 'shuttle' ? 'Harga Flat per Mobil (Rp) *' : 'Harga Normal (IDR) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Harga Diskon (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.discount_price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, discount_price: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                  />
                </div>
                <Input
                  label="Harga Coret / Normal (Opsional)"
                  type="number"
                  min={0}
                  value={form.original_price}
                  onChange={(e) => setForm((prev) => ({ ...prev, original_price: e.target.value }))}
                />
                <Input
                  label="Label Promo (Opsional)"
                  type="text"
                  value={form.promo_label}
                  onChange={(e) => setForm((prev) => ({ ...prev, promo_label: e.target.value }))}
                  placeholder="Contoh: Promo Lebaran"
                />
              </div>

              <Textarea
                label="Ringkasan Paket"
                rows={3}
                value={form.summary}
                onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                className="min-h-[120px]"
              />

              {/* Thumbnail Upload */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Thumbnail Utama (Otomatis WebP &le; 200KB)
                </label>
                <div className="flex items-center gap-4">
                  {form.thumbnail_url && (
                    <img
                      src={form.thumbnail_url}
                      alt="Thumbnail"
                      className="w-20 h-20 rounded-md object-cover border border-border"
                    />
                  )}
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm font-medium text-muted-foreground hover:bg-subtle cursor-pointer">
                    {uploadingThumb ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploadingThumb ? 'Mengompres & Mengunggah...' : 'Pilih Gambar'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingThumb}
                      onChange={handleThumbnailUpload}
                    />
                  </label>
                </div>
              </div>

              {/* Multiple Galleries */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Galeri Foto Paket
                </label>
                <div className="flex flex-wrap gap-3 mb-2">
                  {editingPkg?.package_galleries.map((g) => (
                    <div key={g.id} className="relative group">
                      <img
                        src={g.image_url}
                        alt="Galeri"
                        className="w-20 h-20 rounded-md object-cover border border-border"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingGallery(g.id, g.image_url)}
                        className="absolute -top-1.5 -right-1.5 bg-destructive text-primary-foreground rounded-pill p-0.5 opacity-90 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {pendingGalleryUrls.map((url, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={url}
                        alt="Baru"
                        className="w-20 h-20 rounded-md object-cover border border-border-strong"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPendingGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground rounded-pill p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm font-medium text-muted-foreground hover:bg-subtle cursor-pointer">
                  {uploadingGallery ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploadingGallery ? 'Mengunggah...' : 'Tambah Foto Galeri (Bisa Banyak)'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploadingGallery}
                    onChange={handleGalleryUpload}
                  />
                </label>
              </div>

              {/* Itinerary Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Itinerary Per Hari
                  </label>
                  <button
                    type="button"
                    onClick={addItineraryDay}
                    className="text-xs font-medium text-primary hover:text-primary-hover cursor-pointer"
                  >
                    + Tambah Hari
                  </button>
                </div>
                {form.itinerary.map((dayItem, dayIdx) => (
                  <div
                    key={dayIdx}
                    className="p-4 rounded-md border border-border bg-subtle space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-muted-foreground w-14">
                        Hari {dayItem.day}
                      </span>
                      <input
                        type="text"
                        value={dayItem.title}
                        onChange={(e) => updateItineraryTitle(dayIdx, e.target.value)}
                        placeholder="Judul kegiatan hari ini"
                        className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-surface text-sm"
                      />
                      {form.itinerary.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItineraryDay(dayIdx)}
                          className="text-destructive hover:text-danger-fg p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="pl-14 space-y-1.5">
                      {dayItem.activities.map((act, actIdx) => (
                        <div key={actIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={act}
                            onChange={(e) => updateActivity(dayIdx, actIdx, e.target.value)}
                            placeholder="Aktivitas..."
                            className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => removeActivity(dayIdx, actIdx)}
                            className="text-tertiary-foreground hover:text-destructive cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addActivity(dayIdx)}
                        className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        + Tambah Aktivitas
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Facilities Include / Exclude */}
              <div className="space-y-2">
                {form.service_type === 'shuttle' ? (
                  <div>
                    <p className="text-sm font-medium text-foreground">Spesifikasi Unit &amp; Layanan</p>
                    <p className="text-xs text-muted-foreground">Contoh chip: Avanza / Innova, Maks. 4 Pax + 3 Koper, Include Driver + BBM</p>
                  </div>
                ) : null}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['include', 'exclude'] as const).map((type) => (
                  <div key={type} className="p-4 rounded-md border border-border space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {type === 'include' ? 'Termasuk (Include)' : 'Tidak Termasuk (Exclude)'}
                      </span>
                      <button
                        type="button"
                        onClick={() => addFacility(type)}
                        className="text-xs font-medium text-primary cursor-pointer"
                      >
                        + Tambah
                      </button>
                    </div>
                    {form.facilities[type].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateFacility(type, idx, e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-border text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeFacility(type, idx)}
                          className="text-tertiary-foreground hover:text-destructive cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                    className="rounded border-border-strong"
                  />
                  Tampilkan di Halaman Publik
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, is_featured: e.target.checked }))
                    }
                    className="rounded border-border-strong"
                  />
                  Paket Unggulan (Featured)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-md border border-border text-sm font-medium text-muted-foreground hover:bg-subtle cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending || uploadingThumb || uploadingGallery}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                >
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Simpan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Paket Wisata?"
        description={`Paket "${deleteTarget?.title ?? ''}" akan dihapus permanen beserta galerinya.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
