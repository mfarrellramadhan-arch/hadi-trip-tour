import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Loader2, Save } from 'lucide-react';
import { getSettingsMap, updateSettingsBatch } from '../../services/settingService';
import { uploadImage } from '../../services/storageService';
import { useToast } from '../../components/admin/ToastContext';
import { Button, Card, Input, Textarea } from '../../components/ui';

interface SettingsFormState {
  business_name: string;
  whatsapp_number: string;
  email: string;
  office_address: string;
  instagram_url: string;
  hero_banner_url: string;
  bank_info: string;
  shuttle_section_title: string;
  shuttle_section_subtitle: string;
}

export const AdminSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: settingsMap, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: getSettingsMap,
  });

  const [form, setForm] = useState<SettingsFormState>({
    business_name: '',
    whatsapp_number: '',
    email: '',
    office_address: '',
    instagram_url: '',
    hero_banner_url: '',
    bank_info: '',
    shuttle_section_title: '',
    shuttle_section_subtitle: '',
  });
  const [uploadingBanner, setUploadingBanner] = useState(false);

  useEffect(() => {
    if (settingsMap) {
      setForm({
        business_name: settingsMap.business_name ?? '',
        whatsapp_number: settingsMap.whatsapp_number ?? '',
        email: settingsMap.email ?? '',
        office_address: settingsMap.office_address ?? '',
        instagram_url: settingsMap.instagram_url ?? '',
        hero_banner_url: settingsMap.hero_banner_url ?? '',
        bank_info: settingsMap.bank_info ?? '',
        shuttle_section_title: settingsMap.shuttle_section_title ?? '',
        shuttle_section_subtitle: settingsMap.shuttle_section_subtitle ?? '',
      });
    }
  }, [settingsMap]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateSettingsBatch([
        { key: 'business_name', value: form.business_name.trim() },
        { key: 'whatsapp_number', value: form.whatsapp_number.trim() },
        { key: 'email', value: form.email.trim() },
        { key: 'office_address', value: form.office_address.trim() },
        { key: 'instagram_url', value: form.instagram_url.trim() },
        { key: 'hero_banner_url', value: form.hero_banner_url.trim() },
        { key: 'bank_info', value: form.bank_info.trim() },
        { key: 'shuttle_section_title', value: form.shuttle_section_title.trim() },
        { key: 'shuttle_section_subtitle', value: form.shuttle_section_subtitle.trim() },
      ]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      showToast('Pengaturan situs berhasil disimpan.');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const { publicUrl } = await uploadImage(file, 'settings');
      setForm((prev) => ({ ...prev, hero_banner_url: publicUrl }));
      showToast('Banner berhasil diunggah (WebP). Klik Simpan untuk menerapkan.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah banner', 'error');
    } finally {
      setUploadingBanner(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-heading text-h3 text-foreground">Pengaturan Situs</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Kelola informasi kontak, media sosial, rekening bank, dan banner utama situs.
        </p>
      </div>

      {isLoading ? (
        <Card padding="md" className="space-y-4" aria-label="Memuat pengaturan situs">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-md bg-subtle" />
          ))}
        </Card>
      ) : isError ? (
        <Card padding="md" className="flex flex-col items-start gap-3">
          <p role="alert" className="text-body-s text-danger-fg">Pengaturan situs gagal dimuat.</p>
          <Button size="sm" variant="outline" onClick={() => void refetch()}>Coba Lagi</Button>
        </Card>
      ) : (
        <Card padding="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-5"
        >
          <Input
            label="Nama Bisnis"
            type="text"
            value={form.business_name}
            onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))}
            placeholder="Hadi Tour Indonesia"
          />

          <Input
            label="Nomor WhatsApp Admin (Format: 628xxx)"
            type="tel"
            value={form.whatsapp_number}
            onChange={(e) => setForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
            placeholder="6281234567890"
          />

          <Input
            label="Email Resmi"
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="info@haditrip.com"
          />

          <Textarea
            label="Alamat Kantor"
            rows={2}
            value={form.office_address}
            onChange={(e) => setForm((p) => ({ ...p, office_address: e.target.value }))}
            placeholder="Jl. Raya Kuta No. 12, Bali"
          />

          <Input
            label="URL Instagram"
            type="url"
            value={form.instagram_url}
            onChange={(e) => setForm((p) => ({ ...p, instagram_url: e.target.value }))}
            placeholder="https://instagram.com/haditourtravel"
          />

          <Textarea
            label="Informasi Rekening Bank (Pembayaran)"
            rows={3}
            value={form.bank_info}
            onChange={(e) => setForm((p) => ({ ...p, bank_info: e.target.value }))}
            placeholder="BCA 1234567890 a.n. PT Hadi Tour & Travel"
          />

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">
              Hero Banner Utama
            </label>
            {form.hero_banner_url && (
              <img
                src={form.hero_banner_url}
                alt="Hero Banner"
                className="w-full max-h-48 object-cover rounded-md border border-border mb-3"
              />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm font-medium text-muted-foreground hover:bg-subtle cursor-pointer">
              {uploadingBanner ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {uploadingBanner ? 'Mengunggah...' : 'Unggah Banner Baru'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingBanner}
                onChange={handleBannerUpload}
              />
            </label>
          </div>

          <div className="pt-4 border-t border-border space-y-4">
            <div>
              <h3 className="font-heading text-h4 text-foreground">Section Antar Jemput</h3>
              <p className="text-body-s text-muted-foreground mt-0.5">
                Judul dan deskripsi yang tampil pada section Antar Jemput di halaman publik.
              </p>
            </div>
            <Input
              label="Judul Section Antar Jemput"
              type="text"
              value={form.shuttle_section_title}
              onChange={(e) => setForm((p) => ({ ...p, shuttle_section_title: e.target.value }))}
              placeholder="Antar Jemput Bandara & Stasiun"
            />
            <Textarea
              label="Deskripsi Section Antar Jemput"
              rows={2}
              value={form.shuttle_section_subtitle}
              onChange={(e) => setForm((p) => ({ ...p, shuttle_section_subtitle: e.target.value }))}
              placeholder="Layanan private transfer tepat waktu dengan armada nyaman, driver berpengalaman, dan tarif flat per mobil."
            />
          </div>

          <div className="pt-4 border-t border-border flex justify-end">
            <Button type="submit" disabled={saveMutation.isPending || uploadingBanner} isLoading={saveMutation.isPending}>
              {!saveMutation.isPending && <Save aria-hidden="true" className="size-4" />}
              Simpan Pengaturan
            </Button>
          </div>
        </form>
        </Card>
      )}
    </div>
  );
};
