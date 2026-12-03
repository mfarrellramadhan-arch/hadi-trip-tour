# AGENT.md — Architectural & Multi-Agent Rules

## 1. Tech Stack & Core Libraries
- **Frontend:** React + TypeScript + Vite + Tailwind CSS.
- **Backend / BaaS:** Supabase (`@supabase/supabase-js`) dengan PostgreSQL, Auth, dan Storage (`tour-images`).
- **Routing & State:** `react-router-dom` (pisah layout publik `/` dan layout admin `/admin/*`), `@tanstack/react-query`.
- **Forms & Media:** `react-hook-form`, `zod`, dan `browser-image-compression` (wajib kompres foto ke WebP max ~200KB sebelum upload ke Supabase Storage).

## 2. Database Schema & Types
- Seluruh tipe database mengacu pada `src/types/database.ts` (di-generate via Supabase CLI).
- Tabel utama: `tour_packages`, `package_galleries`, `bookings`, `testimonials`, `site_settings`.
- Kolom `itinerary` (JSONB) bertipe `Array<{ day: number; title: string; activities: string[] }>`.
- Kolom `facilities` (JSONB) bertipe `{ include: string[]; exclude: string[] }`.

## 3. Strict Code Architecture
- **Service Layer Isolation:** Dilarang memanggil `supabase.from(...)` atau `supabase.storage` langsung di dalam file komponen React (`.tsx`). Seluruh query wajib dibungkus dalam fungsi terpisah di `src/services/` (`packageService.ts`, `bookingService.ts`, `testimonialService.ts`, `settingService.ts`, `storageService.ts`).
- **Protected Routes:** Semua rute `/admin/*` (kecuali `/admin/login`) wajib dibungkus komponen `<ProtectedRoute>` yang memvalidasi sesi aktif dari `supabase.auth.getSession()`.

## 4. UI/UX & Dashboard Standards
- Gunakan desain bersih, minimalis, fungsional, dengan palet warna matte/dove yang selaras dengan halaman business profile. Hindari neon glow atau gradasi berlebihan.
- **Single Source of Truth Visual:** Seluruh aturan warna, tipografi, spacing, radius sudut, dan gaya komponen mengacu secara ketat pada `ui-rules.md`. Wajib baca `ui-rules.md` sebelum membuat atau memodifikasi file `.tsx` dan `.css`.
- **Figma MCP Inspection:** Jika diberikan link Figma (format `?node-id=...`), wajib gunakan tool Figma MCP untuk mengekstrak token warna, skala font, dan jarak Auto Layout secara presisi sebelum menulis kode.
- **Proteksi Logic Layer:** Saat merombak tampilan halaman publik maupun `/admin`, DILARANG mengubah kontrak fungsi pada `src/services/*`, `src/hooks/*`, dan `src/types/database.ts`. Hanya perbarui lapisan presentasi (JSX dan Tailwind classes).
- Setiap operasi async di dashboard wajib memiliki **loading skeleton**, **empty state**, **toast notification** (sukses/gagal), serta **dialog konfirmasi** sebelum menghapus data.
- Pada halaman publik, setiap submission form pemesanan wajib menyimpan data ke tabel `bookings` terlebih dahulu, lalu mengarahkan user ke WhatsApp admin (`site_settings.whatsapp_number`) dengan pesan otomatis berisi `booking_code`.

## 5. Agent Role Division
- **OpenCode:** Install dependencies, generate `src/types/database.ts`, dan verifikasi build (`npm run build` / `tsc --noEmit`).
- **Antigravity:** Scaffolding struktur folder `src/services/`, auth login, routing `/admin/*`, dan layout CRUD dashboard.
- **Cursor:** Refactoring halaman publik dari data statis ke React Query, pembuatan dynamic itinerary builder, dan multi-image compression/upload.
- **Copilot:** Helper utilities (format Rupiah, auto-slug generator, WhatsApp URL builder, skema validasi Zod).