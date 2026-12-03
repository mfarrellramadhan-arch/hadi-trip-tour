import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Star, X, Loader2 } from 'lucide-react';
import {
  getAllTestimonials,
  createTestimonial,
  updateTestimonial,
  toggleTestimonialPublish,
  deleteTestimonial,
  type TestimonialRow,
} from '../../services/testimonialService';
import { useToast } from '../../components/admin/ToastContext';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { Badge, Button, Card, Input, Textarea } from '../../components/ui';

interface TestimonialForm {
  customer_name: string;
  trip_taken: string;
  rating: number;
  review_text: string;
  is_published: boolean;
}

const EMPTY_FORM: TestimonialForm = {
  customer_name: '',
  trip_taken: '',
  rating: 5,
  review_text: '',
  is_published: true,
};

export const AdminTestimonialsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: testimonials = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'testimonials'],
    queryFn: getAllTestimonials,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TestimonialRow | null>(null);
  const [form, setForm] = useState<TestimonialForm>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRow | null>(null);

  const toggleMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      toggleTestimonialPublish(id, isPublished),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'testimonials'] });
      showToast('Status publikasi testimoni diperbarui.');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingItem) {
        await updateTestimonial(editingItem.id, form);
      } else {
        await createTestimonial(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'testimonials'] });
      showToast(editingItem ? 'Testimoni diperbarui.' : 'Testimoni ditambahkan.');
      setIsModalOpen(false);
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTestimonial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'testimonials'] });
      showToast('Testimoni dihapus.');
      setDeleteTarget(null);
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: TestimonialRow) => {
    setEditingItem(item);
    setForm({
      customer_name: item.customer_name,
      trip_taken: item.trip_taken,
      rating: item.rating,
      review_text: item.review_text,
      is_published: item.is_published,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading text-h3 text-foreground">Testimoni Pelanggan</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola ulasan pelanggan yang ditampilkan di halaman depan.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus aria-hidden="true" className="size-4" />
          Tambah Testimoni
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padding="md" className="h-36 animate-pulse bg-subtle" />
          ))}
        </div>
      ) : isError ? (
        <Card padding="lg" className="flex flex-col items-center gap-3 text-center">
          <p role="alert" className="text-body-s text-danger-fg">Testimoni gagal dimuat.</p>
          <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba Lagi</Button>
        </Card>
      ) : testimonials.length === 0 ? (
        <Card padding="lg" className="text-center text-body-s text-muted-foreground">
          Belum ada testimoni pelanggan.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((item) => (
            <Card key={item.id} padding="md" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.customer_name}</h3>
                    <p className="text-xs text-muted-foreground">{item.trip_taken}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-star">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">"{item.review_text}"</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.is_published}
                    onChange={() =>
                      toggleMutation.mutate({ id: item.id, isPublished: !item.is_published })
                    }
                    className="rounded border-border-strong"
                  />
                  <Badge variant={item.is_published ? 'success' : 'neutral'}>{item.is_published ? 'Dipublikasikan' : 'Disembunyikan'}</Badge>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-subtle cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg text-destructive hover:bg-danger-bg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-scrim sm:items-center sm:p-4">
          <div className="max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-xl border border-border bg-surface p-6 shadow-[var(--shadow-overlay)] sm:rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif font-semibold text-foreground">
                {editingItem ? 'Edit Testimoni' : 'Tambah Testimoni'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup formulir testimoni"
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
              className="space-y-4"
            >
              <Input
                label="Nama Pelanggan *"
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm((p) => ({ ...p, customer_name: e.target.value }))}
              />
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Paket / Perjalanan *
                </label>
                <input
                  type="text"
                  required
                  value={form.trip_taken}
                  onChange={(e) => setForm((p) => ({ ...p, trip_taken: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Rating (1-5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  required
                  value={form.rating}
                  onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                  className="w-full px-3.5 py-2 rounded-md border border-border text-sm"
                />
              </div>
              <Textarea
                label="Ulasan *"
                rows={3}
                required
                value={form.review_text}
                onChange={(e) => setForm((p) => ({ ...p, review_text: e.target.value }))}
              />
              <label className="inline-flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                  className="rounded border-border-strong"
                />
                Publikasikan langsung
              </label>

              <div className="flex justify-end gap-3 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
                <Button type="submit" isLoading={saveMutation.isPending}>Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Testimoni?"
        description={`Testimoni dari "${deleteTarget?.customer_name ?? ''}" akan dihapus permanen.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
