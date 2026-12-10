import { useState } from 'react';
import { ChevronDown, ChevronUp, ImagePlus, Pencil, Trash2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getAllPackages } from '../../services/packageService';
import { useAdminGalleries, useCreateGallery, useDeleteGallery, useUpdateGallery } from '../../hooks/useGalleries';
import type { TripGallery } from '../../types/database';
import type { GalleryCreatePayload, GalleryUpdatePayload } from '../../services/galleryService';
import { useToast } from '../../components/admin/ToastContext';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { Badge, Button, Card } from '../../components/ui';
import { GalleryFormModal } from './GalleryFormModal';

export function AdminGalleryPage() {
  const { showToast } = useToast();
  const { data: galleries = [], isLoading, isError, refetch } = useAdminGalleries();
  const { data: packages = [] } = useQuery({ queryKey: ['admin', 'packages'], queryFn: getAllPackages });
  const createMutation = useCreateGallery();
  const updateMutation = useUpdateGallery();
  const deleteMutation = useDeleteGallery();
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TripGallery | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TripGallery | null>(null);

  const openCreate = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const openEdit = (item: TripGallery) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleSubmit = (payload: GalleryCreatePayload | GalleryUpdatePayload) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, payload: payload as GalleryUpdatePayload }, {
        onSuccess: () => {
          showToast('Foto galeri diperbarui.');
          setFormOpen(false);
        },
        onError: (error) => showToast(error.message, 'error'),
      });
    } else {
      createMutation.mutate(payload as GalleryCreatePayload, {
        onSuccess: () => {
          showToast('Foto ditambahkan ke galeri.');
          setFormOpen(false);
        },
        onError: (error) => showToast(error.message, 'error'),
      });
    }
  };

  const toggleActive = (item: TripGallery) => {
    updateMutation.mutate({ id: item.id, payload: { is_active: !item.is_active } }, {
      onSuccess: () => showToast(item.is_active ? 'Foto disembunyikan dari publik.' : 'Foto ditampilkan di galeri publik.'),
      onError: (error) => showToast(error.message, 'error'),
    });
  };

  const changeOrder = (item: TripGallery, amount: number) => {
    updateMutation.mutate({ id: item.id, payload: { display_order: Math.max(0, item.display_order + amount) } }, {
      onSuccess: () => showToast('Urutan tampil diperbarui.'),
      onError: (error) => showToast(error.message, 'error'),
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        showToast('Foto galeri dan file penyimpanannya dihapus.');
        setDeleteTarget(null);
      },
      onError: (error) => showToast(error.message, 'error'),
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-h3 text-foreground">Galeri Perjalanan</h2>
          <p className="mt-1 text-body-s text-muted-foreground">Kelola dokumentasi perjalanan yang ditampilkan di halaman depan.</p>
        </div>
        <Button type="button" onClick={openCreate}><ImagePlus aria-hidden="true" className="size-4" />Tambah Foto</Button>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Memuat galeri" aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => <Card key={index} padding="none" className="h-72 animate-pulse bg-subtle" />)}
        </div>
      ) : isError ? (
        <Card className="flex flex-col items-start gap-3">
          <p role="alert" className="text-body-s text-danger-fg">Daftar galeri gagal dimuat.</p>
          <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba Lagi</Button>
        </Card>
      ) : galleries.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-md bg-primary-subtle text-primary"><ImagePlus aria-hidden="true" className="size-6" /></div>
          <h3 className="font-heading text-h4 text-foreground">Belum ada foto perjalanan</h3>
          <p className="max-w-prose text-body-s text-muted-foreground">Tambahkan foto perjalanan pertama agar pengunjung dapat melihat pengalaman nyata para traveler.</p>
          <Button onClick={openCreate}><ImagePlus aria-hidden="true" className="size-4" />Tambah Foto Pertama</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {galleries.map((item) => (
            <Card key={item.id} padding="none" className="overflow-hidden">
              <div className="relative aspect-[4/3] bg-subtle">
                <img src={item.image_url} alt={`${item.location} — ${item.caption}`} className="size-full object-cover" loading="lazy" decoding="async" />
                <Badge variant={item.is_active ? 'success' : 'neutral'} className="absolute left-3 top-3">{item.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </div>
              <div className="space-y-4 p-5">
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-h4 text-foreground">{item.caption}</h3>
                  <p className="mt-1 truncate text-body-s text-muted-foreground">{item.location}{item.trip_date ? ` · ${formatDate(item.trip_date)}` : ''}</p>
                  <p className="mt-1 truncate text-caption text-tertiary-foreground">{item.tour_packages?.title ?? 'Tanpa paket terkait'}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-caption text-muted-foreground">Urutan {item.display_order}</span>
                    <Button type="button" variant="outline" size="icon" className="size-11" aria-label={`Naikkan urutan ${item.caption}`} onClick={() => changeOrder(item, -1)} disabled={item.display_order === 0 || updateMutation.isPending}><ChevronUp aria-hidden="true" className="size-4" /></Button>
                    <Button type="button" variant="outline" size="icon" className="size-11" aria-label={`Turunkan urutan ${item.caption}`} onClick={() => changeOrder(item, 1)} disabled={updateMutation.isPending}><ChevronDown aria-hidden="true" className="size-4" /></Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => toggleActive(item)} disabled={updateMutation.isPending}>{item.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
                    <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={`Edit foto ${item.caption}`} onClick={() => openEdit(item)}><Pencil aria-hidden="true" className="size-4" /></Button>
                    <Button type="button" variant="ghost" size="icon" className="size-11 text-destructive hover:bg-danger-bg" aria-label={`Hapus foto ${item.caption}`} onClick={() => setDeleteTarget(item)}><Trash2 aria-hidden="true" className="size-4" /></Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <GalleryFormModal
        isOpen={formOpen}
        item={editingItem}
        packages={packages}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri?"
        description={`Foto “${deleteTarget?.caption ?? ''}” dan file gambarnya akan dihapus permanen.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
