-- Menambahkan email resmi pada pengaturan situs.
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS email text;

-- Aplikasi menyimpan pengaturan sebagai key/value, jadi pastikan baris email tersedia.
INSERT INTO site_settings (key, value, description)
VALUES ('email', 'info@haditrip.com', 'Email resmi yang tampil di halaman publik')
ON CONFLICT (key) DO NOTHING;
