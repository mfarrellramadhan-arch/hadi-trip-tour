---
description: UI/UX Engineering & Styling Standards for the Tour & Travel app (public site + /admin), aligned with the Figma design system
globs: ["**/*.tsx", "**/*.jsx", "**/*.css", "**/*.html"]
alwaysApply: true
---

# UI/UX & Frontend Engineering Rules

Anda bertindak sebagai Senior Frontend Engineer & UI/UX Specialist. Patuhi seluruh standar berikut setiap kali membuat, mengubah, atau merefaktor kode antarmuka pengguna (UI). Sumber kebenaran visual adalah file Figma proyek ini; Bagian 8 berisi token final hasil desain tersebut.

## 1. Visual Discipline & Anti-Slop Guardrails
* **Clean & Functional First:** Prioritaskan keterbacaan, kontras yang jelas, dan hierarki informasi dibandingkan dekorasi.
* **Data-Backed Elements Only:** Setiap elemen visual harus punya sumber data (kolom database) atau fungsi nyata. Dilarang menambah grafik, sparkline, metrik, atau ornamen dekoratif yang tidak ada di desain. Satu-satunya konten statis yang diizinkan: logo teks dan section "Mengapa Memilih Kami".
* **No Generic AI Aesthetics:** Dilarang *neon glow*, gradasi (termasuk ungu-biru dan gradasi overlay), *drop shadow* tebal, dan animasi melayang yang mengganggu fokus.
* **Flat Scrim:** Overlay di atas gambar (hero, "+8 foto") memakai warna solid beropasitas (`bg-scrim`), bukan `bg-gradient-*`.
* **Subtle Elevation:** Pisahkan elemen dengan `border` 1px atau perbedaan surface. Shadow HANYA satu: `shadow-overlay`, dan hanya untuk Modal, Drawer, Dropdown/Popover, serta tombol WhatsApp mengambang. Kartu dan tabel tidak pernah memakai shadow.
* **Consistent Geometry:** Radius mengikuti skala di Bagian 8 (kartu `rounded-lg`, tombol & input `rounded-md`, modal `rounded-xl`, badge `rounded-pill`). Jangan memakai nilai radius lain.

## 2. Color & Theme Management
* **Tokenized Colors Only:** Dilarang menulis hex (`#ffffff`) atau `rgb()` mentah di dalam `.tsx`. Seluruh warna didefinisikan sebagai CSS variable di `src/index.css` dan dipetakan di Tailwind (Bagian 8), lalu dipakai lewat token semantik (`bg-background`, `bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, dll.). Dilarang memakai palet bawaan Tailwind (`gray-500`, `green-600`, dst.) di komponen.
* **Single Accent:** Hanya satu warna aksen (`primary`, Deep Forest Green). Warna hangat (`warm`) hanya untuk badge Unggulan. Dilarang menambah warna aksen baru.
* **Single Theme:** Hanya tema terang (matte, warm alabaster). Jangan membuat dark mode kecuali tokennya didefinisikan eksplisit.
* **Contrast:** Teks memenuhi WCAG AA (minimal 4.5:1), termasuk teks di atas gambar hero.
* **Semantic Status (soft badge):** gunakan pasangan token `*-bg` + `*-fg` sesuai pemetaan database:

  | Data | Nilai | Badge |
  |---|---|---|
  | `payment_status` | `unpaid` | danger, "Belum Bayar" |
  | `payment_status` | `dp` | info, "DP" |
  | `payment_status` | `paid` | success, "Lunas" |
  | `booking_status` | `pending` | warning, "Pending" |
  | `booking_status` | `confirmed` | info, "Dikonfirmasi" |
  | `booking_status` | `completed` | success, "Selesai" |
  | `booking_status` | `cancelled` | neutral, "Dibatalkan" |
  | `is_featured` | true | featured (warm), "Unggulan" |
  | diskon | `discount_price` ada | discount, "Hemat {n}%" (dihitung dari `price` dan `discount_price`) |

  Simpan pemetaan ini di satu tempat (mis. `src/lib/status.ts`) dan jangan menduplikasinya di komponen.

## 3. Layout, Spacing & Typography
* **Strict Spacing Scale (8pt grid):** Gunakan skala bawaan Tailwind yang setara dengan variable Figma: `4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 120` px = `p-1, p-2, p-3, p-4, p-6, p-8, p-12, p-16, p-20, p-24, p-30`. Hindari *arbitrary values* kecuali untuk dimensi tetap dari Figma (lihat tabel dimensi di Bagian 8).
* **Breathing Room:** Jarak antar-section publik `py-16` (mobile, 64px) dan `py-24` hingga `py-30` (desktop, 96–120px). Padding kartu minimal `p-6`. Gap standar `gap-4`, `gap-6`, `gap-8`.
* **Grid & Container:** Container maksimum 1280px (`max-w-[1280px]`), margin horizontal `px-5` (mobile), `px-8` (tablet), `px-20` (desktop). Grid desktop 12 kolom, gutter `gap-6`. Grid paket: 1 kolom mobile, `md:grid-cols-2`, `lg:grid-cols-3`.
* **Typography Hierarchy:**
  * Tepat 2 font: **Plus Jakarta Sans** (`font-heading`) untuk Display, H1–H4; **Inter** (`font-body`) untuk teks isi, form, tabel, dan semua angka.
  * Gunakan skala teks Bagian 8 (utility `text-display`, `text-h1`, dst.), bukan ukuran liar.
  * Wajib `tabular-nums` pada semua nominal Rupiah, tanggal, jumlah, kode booking, dan angka KPI. Di tabel, kolom angka rata kanan.
  * Format Rupiah SELALU lewat satu helper (mis. `formatRupiah()` di `src/lib/format.ts`): `Rp 1.850.000` (titik ribuan, spasi setelah `Rp`, tanpa desimal). Dilarang memformat harga manual di komponen.
  * Batasi panjang baris paragraf (`max-w-prose`, 60–75 karakter). Teks judul kartu paket maksimal 2 baris dan summary maksimal 2 baris (`line-clamp-2`).
  * Teks rata kiri secara konsisten; hindari teks center kecuali tombol "Muat Lebih Banyak", state sukses booking, dan empty state.

## 4. Component Architecture & Reusability
* **Primitives Over Custom:** Sebelum membuat Modal, Drawer, Dropdown, Select, Tabs, Accordion, Tooltip, Switch, atau Checkbox dari nol, wajib pakai primitif teruji aksesibilitas (Radix UI / shadcn/ui) dan restyle dengan token di atas.
* **Shared Component Set:** Komponen di `src/components/ui/` dipakai seragam oleh `/` dan `/admin/*`: `Button`, `Input` (varian Text, Textarea, Select, Date, Phone `+62`, NumberStepper, Search, Password, FileDropzone), `Switch`, `Checkbox`, `Badge`, `Card`, `Modal`, `Drawer`, `BottomSheet`, `Table`, `Tabs`, `SegmentedFilter`, `Accordion`, `Avatar`. Dilarang membuat varian gaya sendiri di halaman.
* **Variants via `cva`:** Varian komponen mengikuti Figma persis: Button `primary | secondary | ghost | destructive | icon` × `sm | md | lg`; Badge `success | warning | info | danger | neutral | featured | discount`.
* **Single Responsibility:** Pecah komponen lebih dari 150–200 baris menjadi sub-komponen (mis. `PackageCard`, `ItineraryAccordion`, `BookingForm`, `PriceSummary`, `ItineraryBuilder`).
* **Separation of Concerns:** Data fetching, state kompleks, dan transformasi data berada di custom hooks / services, bukan di komponen UI.

## 5. Responsive Design & State Handling
* **Mobile-First:** Tulis kelas dasar untuk mobile (390px), lalu `md:` (768px) dan `lg:` (1280px+). Tidak boleh ada *horizontal overflow*.
* **Pola Responsif dari Figma:**
  * Tabel admin berubah menjadi daftar *Mobile Row Card* di bawah `md`.
  * Modal desktop menjadi *Bottom Sheet* (radius atas 24px, handle 40×4) di mobile; Drawer booking mengikuti pola yang sama.
  * Sidebar admin menjadi Drawer kiri 288px dengan scrim di mobile.
  * Filter destinasi scroll horizontal di mobile; testimoni memakai scroll-snap di mobile.
  * Halaman detail paket mobile memakai sticky bottom bar (harga + tombol "Pesan Sekarang").
* **Touch Target:** Area sentuh minimal 44px. Input memakai `text-base` (16px) agar iOS tidak zoom.
* **Mandatory UI States:** Setiap komponen berbasis data asinkron menangani 4 kondisi:
  1. **Loading:** skeleton yang menyerupai bentuk konten (kartu paket, baris tabel, KPI), bukan spinner kosong.
  2. **Empty:** pesan informatif + CTA (mis. admin: "Belum ada paket" + "Tambah Paket Pertama").
  3. **Error:** pesan jelas + tombol *retry*.
  4. **Populated:** tampilan utama.
* **State Form Booking:** Default, Validation Error (pesan per field + banner), Loading ("Memproses...", input disabled), Success (kode `TRX-YYYYMMDD-XXXX` + ringkasan + info pembayaran dari `bank_info` + hitung mundur 5 detik ke WhatsApp admin), dan pratinjau pesan WhatsApp. Total harga dihitung otomatis dari `pax_count` × (`discount_price` ?? `price`).

## 6. Accessibility (a11y) & Micro-Interactions
* **Interactive Feedback:** Semua elemen interaktif punya `:hover`, `:focus-visible`, `:disabled`, dan kursor yang sesuai. Focus ring: `ring-2 ring-ring ring-offset-2`; untuk input fokus: border `primary` + ring 3px `primary/15`.
* **Semantic HTML & ARIA:** Pakai `<nav>`, `<main>`, `<header>`, `<section>`, `<button>`. Jangan pakai `<div>` sebagai tombol. Wajib `alt` pada gambar (mis. judul paket) dan `aria-label` pada tombol ikon saja (close, hamburger, edit, hapus, salin).
* **Icons:** Lucide, stroke 1.5, ukuran 16/20/24.
* **Purposeful Motion:** Transisi 150–250ms `ease-out`. Tanpa animasi dekoratif.
* **Tabel & Form:** Header tabel memakai `<th scope="col">`; setiap input punya `<label>` terhubung; pesan error memakai `aria-describedby`.

## 7. Execution Workflow & Architecture Guardrails
1. **Figma MCP Inspection:** Jika diberi link frame Figma (`?node-id=...`), wajib baca frame lewat Figma MCP (HEX, tipografi, radius, jarak Auto Layout) sebelum menulis kode. Jika ada selisih dengan Bagian 8, laporkan selisihnya dan JANGAN mengubah token diam-diam.
2. **Tokens First:** Urutan kerja: (a) pastikan token di `src/index.css` sesuai Bagian 8 (Tailwind v4 memakai `@theme inline`; versi yang lebih lama memakai `tailwind.config`), (b) bangun/perbarui komponen di `src/components/ui/`, (c) baru terapkan ke halaman. Urutan halaman yang disarankan: Admin Layout → Overview → Kelola Paket → Kelola Pemesanan → Beranda publik → Detail & Booking → Testimoni & Pengaturan.
3. **Reuse Shared Primitives:** Gunakan komponen `src/components/ui/` untuk `/` maupun `/admin/*`. Jangan membuat style tombol/kartu/badge baru di level halaman.
4. **Protect Business Logic:** DILARANG mengubah kontrak fungsi pada `src/services/*`, `src/hooks/*`, dan `src/types/database.ts`, serta skema Supabase dan alur booking (`TRX-YYYYMMDD-XXXX`, pengalihan WhatsApp). Hanya ubah lapisan presentasi (JSX dan kelas Tailwind).
5. **Build & Responsive Audit:** Sebelum selesai: tidak ada overflow horizontal di 390px, semua state (loading, empty, error) tertangani, tidak ada hex/warna Tailwind bawaan di `.tsx` (`grep -rE "#[0-9a-fA-F]{3,8}|(gray|slate|zinc|green|emerald)-[0-9]" src --include=*.tsx` harus kosong), dan `npm run build` lulus tanpa error.

## 8. Project Design Tokens (dari Figma Design System)

### 8.1 Fonts & Skala Tipografi
- **Heading:** Plus Jakarta Sans (600/700), digunakan untuk Display dan H1–H4.
- **Body & angka:** Inter (400/500/600/700), digunakan untuk teks, tabel, label, caption, dan harga. Aktifkan `tabular-nums` untuk angka Rupiah, tanggal, jumlah, dan kode.
- Google Fonts memakai `display=swap`; fallback kedua keluarga ke `ui-sans-serif, system-ui, sans-serif`.
- Skala terukur pada frame `Foundations · Tour & Travel` (ukuran/line-height dalam px):

  | Token | Desktop | Mobile | Weight |
  |---|---:|---:|---|
  | Display | 56/64 | 36/44 | 700 |
  | H1 | 44/52 | 32/40 | 700 |
  | H2 | 36/44 | 28/36 | 700 |
  | H3 | 28/36 | — | 600 |
  | H4 | 20/28 | — | 600 |
  | Body/L | 18/28 | — | 400 |
  | Body/M | 16/24 | — | 400 |
  | Body/S | 14/20 | — | 400 |
  | Label | 14/20 | — | 600 |
  | Caption | 12/16 | — | 500 |
  | Overline | 12/16 | — | 600, uppercase, letter-spacing 0.04em |
  | Price/L | 24/32 | — | 700 |
  | Price/M | 18/24 | — | 600 |
  | Price/S, Price/Strike | 14/20 | — | 500, 400 |

### 8.2 CSS Variables (`src/index.css`)
Nilai berikut diekstrak dari frame Foundations; status menggunakan pasangan `bg/text` yang juga ditampilkan di frame. `destructive` adalah alias semantik untuk token Figma `danger`.

```css
:root {
  /* Surfaces */
  --background: #FAF9F6;          /* bg/canvas */
  --surface: #FFFFFF;             /* bg/surface */
  --subtle: #F5F4F0;              /* bg/subtle */

  /* Borders */
  --border: #E5E5E0;              /* border/default */
  --border-strong: #D6D3CD;       /* border/strong */

  /* Text */
  --foreground: #18181B;          /* text/primary */
  --muted-foreground: #57534E;    /* text/secondary */
  --tertiary-foreground: #78716C; /* text/tertiary */
  --disabled-foreground: #A8A29E; /* text/disabled */

  /* Accent */
  --primary: #1B4332;             /* accent/primary */
  --primary-hover: #143325;
  --primary-pressed: #0F281D;
  --primary-foreground: #FFFFFF;  /* text/on-accent */
  --primary-subtle: #E8F0EB;      /* accent/subtle */
  --ring: #1B4332;                /* focus/ring */

  /* Warm */
  --warm: #F5EBDD;
  --warm-foreground: #7A5A2B;
  --star: #C8A97E;

  /* Status */
  --success-bg: #E6F1EA; --success-fg: #2F6B4F;
  --warning-bg: #FBF1DC; --warning-fg: #8A5A0B;
  --info-bg: #E8EEF5; --info-fg: #2C4A6B;
  --destructive: #9B2C20;
  --destructive-bg: #F8E6E3; --destructive-fg: #9B2C20;
  --destructive-border: #E8C4BE;
  --neutral-bg: #F0EEE9; --neutral-fg: #57534E;

  /* Overlay */
  --scrim: rgb(24 24 27 / 0.5);
  --scrim-image: rgb(24 24 27 / 0.4);
  --shadow-overlay: 0 24px 48px rgb(24 24 27 / 0.12);

  /* Font family aliases */
  --font-family-heading: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-family-body: Inter, ui-sans-serif, system-ui, sans-serif;
}
```

### 8.3 Tailwind CSS v4 mapping (`src/index.css`)
Proyek memakai Tailwind CSS v4 (`@tailwindcss/vite`), jadi theme dipetakan langsung melalui `@theme inline`, bukan `tailwind.config.ts`.

```css
@theme inline {
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-subtle: var(--subtle);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-foreground: var(--foreground);
  --color-muted-foreground: var(--muted-foreground);
  --color-tertiary-foreground: var(--tertiary-foreground);
  --color-disabled-foreground: var(--disabled-foreground);
  --color-ring: var(--ring);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-pressed: var(--primary-pressed);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-subtle: var(--primary-subtle);
  --color-warm: var(--warm);
  --color-warm-foreground: var(--warm-foreground);
  --color-star: var(--star);
  --color-success-bg: var(--success-bg);
  --color-success-fg: var(--success-fg);
  --color-warning-bg: var(--warning-bg);
  --color-warning-fg: var(--warning-fg);
  --color-info-bg: var(--info-bg);
  --color-info-fg: var(--info-fg);
  --color-destructive: var(--destructive);
  --color-destructive-bg: var(--destructive-bg);
  --color-destructive-fg: var(--destructive-fg);
  --color-destructive-border: var(--destructive-border);
  --color-danger-bg: var(--destructive-bg);
  --color-danger-fg: var(--destructive-fg);
  --color-danger-border: var(--destructive-border);
  --color-neutral-bg: var(--neutral-bg);
  --color-neutral-fg: var(--neutral-fg);
  --color-scrim: var(--scrim);
  --color-scrim-image: var(--scrim-image);

  --font-heading: var(--font-family-heading);
  --font-body: var(--font-family-body);
  --font-sans: var(--font-family-body);

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-pill: 999px;

  --text-display: 3.5rem;
  --text-display--line-height: 4rem;
  --text-display--letter-spacing: -0.02em;
  --text-display--font-weight: 700;
  --text-h1: 2.75rem;
  --text-h1--line-height: 3.25rem;
  --text-h1--letter-spacing: -0.02em;
  --text-h1--font-weight: 700;
  --text-h2: 2.25rem;
  --text-h2--line-height: 2.75rem;
  --text-h2--letter-spacing: -0.01em;
  --text-h2--font-weight: 700;
  --text-h3: 1.75rem;
  --text-h3--line-height: 2.25rem;
  --text-h3--letter-spacing: -0.01em;
  --text-h3--font-weight: 600;
  --text-h4: 1.25rem;
  --text-h4--line-height: 1.75rem;
  --text-h4--letter-spacing: -0.01em;
  --text-h4--font-weight: 600;
  --text-body-l: 1.125rem;
  --text-body-l--line-height: 1.75rem;
  --text-body-m: 1rem;
  --text-body-m--line-height: 1.5rem;
  --text-body-s: 0.875rem;
  --text-body-s--line-height: 1.25rem;
  --text-label: 0.875rem;
  --text-label--line-height: 1.25rem;
  --text-label--font-weight: 600;
  --text-caption: 0.75rem;
  --text-caption--line-height: 1rem;
  --text-caption--font-weight: 500;
}
```
Catatan penggunaan responsif: Display/H1/H2 mobile masing-masing 36/44, 32/40, dan 28/36px; pasang ukuran mobile sebagai base lalu beralih ke `text-display`, `text-h1`, dan `text-h2` pada breakpoint desktop.

### 8.4 Radius
| Elemen | Token |
|---|---|
| Kartu, tabel wrapper, Package Card, dropzone | `rounded-lg` (16px) |
| Tombol, input, select, ikon wadah 48×48, Day Card kecil | `rounded-md` (12px) |
| Modal, Drawer, Login Card, panel hero | `rounded-xl` (24px) |
| Thumbnail tabel, sel galeri kecil | `rounded-sm` (8px) |
| Badge, pill "Hari N", segmented filter | `rounded-pill` |

### 8.5 Dimensi Komponen
| Elemen | Ukuran |
|---|---|
| Button | sm `h-9 px-4`, md `h-11 px-5`, lg `h-[52px] px-7`; icon-only 36/44 |
| Input / Select / Date | `h-12 px-4 text-base`; Textarea `min-h-[120px]` |
| Toggle Switch | 44×24, knob 20 |
| Badge | `h-6 px-2.5 text-caption font-semibold` |
| Navbar publik | `h-20` desktop, `h-16` mobile |
| Hero | panel `h-[600px]` desktop (`h-[480px]` mobile), search bar 960×80 |
| Package Card | media rasio 4:3, konten `p-6`, `gap-3` |
| Modal | sm 480, md 640, lg 720 (form admin) / 1120 (detail paket); header 72, footer 80 |
| Drawer booking | lebar 480 |
| Sidebar admin | `w-[264px]`; item menu `h-11`; topbar `h-[72px]`; konten `p-8`, max 1136 |
| Tabel | header `h-12`, baris `h-[72px]` (kompak 56), pagination `h-16` |
| WhatsApp floating | 56×56, `bg-primary`, `bottom-6 right-6`, `border-2 border-background` |

### 8.6 Footer publik
`bg-primary` dengan teks `text-primary-foreground` (sekunder `/70`), border atas `border-primary-foreground/15`. Ini satu-satunya blok publik berlatar aksen penuh.
