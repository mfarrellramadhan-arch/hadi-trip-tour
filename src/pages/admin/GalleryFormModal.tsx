import { useEffect, useState, type FormEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import type { TripGallery } from '../../types/database';
import type { TourPackageRow } from '../../services/packageService';
import type { GalleryCreatePayload, GalleryUpdatePayload } from '../../services/galleryService';
import { Button, Input, Modal, Select } from '../../components/ui';

interface GalleryFormModalProps {
  isOpen: boolean;
  item: TripGallery | null;
  packages: TourPackageRow[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: GalleryCreatePayload | GalleryUpdatePayload) => void;
}

export function GalleryFormModal({ isOpen, item, packages, isSaving, onClose, onSubmit }: GalleryFormModalProps) {
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tripDate, setTripDate] = useState('');
  const [packageId, setPackageId] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    setImageFile(undefined);
    setPreviewUrl(item?.image_url ?? '');
    setCaption(item?.caption ?? '');
    setLocation(item?.location ?? '');
    setTripDate(item?.trip_date ?? '');
    setPackageId(item?.package_id ?? '');
    setDisplayOrder(item?.display_order ?? 0);
    setIsActive(item?.is_active ?? true);
  }, [item, isOpen]);

  useEffect(() => () => {
    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleImageChange = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!item && !imageFile) return;
    onSubmit({
      caption: caption.trim(),
      location: location.trim(),
      trip_date: tripDate || null,
      package_id: packageId || null,
      display_order: displayOrder,
      is_active: isActive,
      ...(imageFile ? { imageFile } : {}),
    } as GalleryCreatePayload | GalleryUpdatePayload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}
      description="Foto akan dikompres ke WebP sebelum disimpan."
      size="lg"
      footer={(
        <>
          <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
          <Button type="submit" form="gallery-form" isLoading={isSaving}>Simpan Foto</Button>
        </>
      )}
    >
      <form id="gallery-form" onSubmit={submit} className="space-y-5">
        <div>
          <span className="mb-2 block text-label text-foreground">Upload Foto {!item ? '*' : ''}</span>
          <label className="group flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-border-strong bg-subtle text-center transition-colors hover:border-primary focus-within:ring-2 focus-within:ring-ring">
            {previewUrl ? (
              <img src={previewUrl} alt="Pratinjau foto galeri" className="max-h-64 w-full object-contain" />
            ) : (
              <span className="flex flex-col items-center gap-2 p-6 text-muted-foreground">
                <ImagePlus aria-hidden="true" className="w-8 h-8 shrink-0 text-primary" strokeWidth={1.75} />
                <span className="text-body-s">Pilih foto untuk melihat pratinjau</span>
              </span>
            )}
            <input type="file" accept="image/*" required={!item} className="sr-only" onChange={(event) => handleImageChange(event.target.files?.[0])} />
          </label>
          {imageFile ? <p className="mt-2 text-caption text-muted-foreground">Foto baru siap dikompres ke WebP saat disimpan.</p> : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Judul / Caption singkat *" required maxLength={140} value={caption} onChange={(event) => setCaption(event.target.value)} />
          <Input label="Lokasi Destinasi *" required maxLength={120} value={location} onChange={(event) => setLocation(event.target.value)} />
          <Input label="Tanggal Trip (opsional)" type="date" value={tripDate} onChange={(event) => setTripDate(event.target.value)} />
          <Select
            label="Paket Wisata Terkait (opsional)"
            value={packageId || 'none'}
            onValueChange={(value) => setPackageId(value === 'none' ? '' : value)}
            options={[{ value: 'none', label: 'Tanpa paket terkait' }, ...packages.map((pkg) => ({ value: pkg.id, label: pkg.title }))]}
            placeholder="Pilih paket"
          />
          <Input label="Urutan Tampil" type="number" min={0} step={1} value={displayOrder} onChange={(event) => setDisplayOrder(Math.max(0, Number(event.target.value)))} />
          <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-md border border-border px-4 text-label text-foreground">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="size-4 accent-primary" />
            Tampilkan di galeri publik
          </label>
        </div>
      </form>
    </Modal>
  );
}
