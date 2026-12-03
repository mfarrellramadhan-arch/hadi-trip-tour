-- Seed 6 paket wisata dummy untuk tabel public.tour_packages
-- Struktur mengikuti src/types/database.ts dan AGENT.md:
--   itinerary  : [{"day": 1, "title": "...", "activities": ["..."]}]
--   facilities : {"include": ["..."], "exclude": ["..."]}
-- Catatan: promo_label disimpan eksplisit. discount_price dibiarkan NULL karena
-- harga promo sudah direpresentasikan oleh price + original_price.

INSERT INTO public.tour_packages (
  title,
  slug,
  destination,
  duration_days,
  price,
  discount_price,
  original_price,
  promo_label,
  summary,
  thumbnail_url,
  is_active,
  is_featured,
  itinerary,
  facilities
)
VALUES
(
  'Explore Bromo Midnight Sunrise',
  'explore-bromo-midnight-sunrise',
  'Malang & Bromo',
  2,
  1250000,
  NULL,
  1500000,
  'Hemat 17%',
  'Nikmati pengalaman magis menyaksikan golden sunrise di Puncak Penanjakan, menjelajahi lautan pasir dengan Jeep 4x4, dan mendaki kawah aktif Gunung Bromo bersama guide lokal. Paket 2 hari 1 malam ini dirancang untuk perjalanan singkat yang tetap berkesan, lengkap dengan penjemputan dari Malang atau Surabaya.',
  'https://images.pexels.com/photos/38262907/pexels-photo-38262907.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  true,
  '[
    {
      "day": 1,
      "title": "Penjemputan Malam & Berburu Sunrise Penanjakan",
      "activities": [
        "00.00 - Penjemputan di hotel, stasiun, atau bandara Malang dan Surabaya",
        "02.30 - Tiba di titik transit Bromo dan berpindah ke armada Jeep 4x4",
        "04.00 - Menuju Puncak Penanjakan 1 untuk menunggu golden sunrise",
        "05.15 - Menikmati panorama Gunung Bromo, Batok, dan Semeru saat matahari terbit",
        "07.00 - Turun ke Lautan Pasir, mengunjungi Pura Luhur Poten dan kawah Bromo",
        "09.30 - Foto bersama Jeep di Pasir Berbisik dan Savana Bukit Teletubbies",
        "12.00 - Makan siang mandiri, check-in homestay, dan waktu bebas"
      ]
    },
    {
      "day": 2,
      "title": "Eksplorasi Desa Wisata & Kembali ke Kota",
      "activities": [
        "07.00 - Sarapan pagi di homestay dengan suasana pegunungan",
        "08.30 - Mengunjungi Desa Wisata Ngadas dan perkebunan warga",
        "10.30 - Mencicipi kuliner lokal dan berburu oleh-oleh khas Bromo",
        "12.30 - Check-out dan perjalanan kembali ke Malang atau Surabaya",
        "15.00 - Pengantaran ke titik penjemputan awal"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Jeep Hardtop 4x4 privat selama tur Bromo",
      "Tiket masuk Taman Nasional Bromo Tengger Semeru",
      "Guide lokal berpengalaman dan masker gas",
      "Antar-jemput hotel, stasiun, atau bandara Malang dan Surabaya",
      "Menginap 1 malam di homestay nyaman dengan sarapan",
      "Air mineral dan asuransi jiwa perjalanan"
    ],
    "exclude": [
      "Tiket pesawat atau kereta menuju Malang dan Surabaya",
      "Sewa kuda di Lautan Pasir Bromo",
      "Makan siang dan makan malam di luar paket",
      "Pengeluaran pribadi dan sewa jaket",
      "Tipping sukarela untuk guide dan driver"
    ]
  }'::jsonb
),
(
  'Eksotisme Nusa Penida & Ubud',
  'eksotisme-nusa-penida-ubud',
  'Bali',
  3,
  2450000,
  NULL,
  2850000,
  'Promo Spesial',
  'Jelajahi tebing Kelingking Beach, Angel Billabong, dan hamparan pasir putih Nusa Penida, lalu tenggelam dalam suasana budaya Ubud yang tenang. Paket 3 hari 2 malam ini memadukan petualangan laut, wisata alam, dan sunset Uluwatu dalam satu perjalanan Bali yang lengkap.',
  'https://images.pexels.com/photos/4239627/pexels-photo-4239627.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  true,
  '[
    {
      "day": 1,
      "title": "Kedatangan, Ubud & Sunset Uluwatu",
      "activities": [
        "Penjemputan di Bandara Ngurah Rai dengan kalungan bunga sambutan",
        "Mengunjungi hutan sawah terasering Tegalalang dan Puri Saren Ubud",
        "Makan siang kuliner khas Bali di tengah suasana Ubud",
        "Menyaksikan Tari Kecak dan sunset dramatis di Pura Uluwatu",
        "Makan malam seafood di Jimbaran dan check-in hotel"
      ]
    },
    {
      "day": 2,
      "title": "Petualangan Nusa Penida: Kelingking & Broken Beach",
      "activities": [
        "Sarapan pagi lalu menuju Pelabuhan Sanur untuk naik fast boat",
        "Tiba di Nusa Penida dan menikmati panorama Kelingking Beach",
        "Menjelajahi Broken Beach dan kolam alami Angel Billabong",
        "Snorkeling di Crystal Bay bersama guide lokal",
        "Kembali ke Bali, makan malam, dan istirahat di hotel"
      ]
    },
    {
      "day": 3,
      "title": "Pura Tanah Lot & Pengantaran Bandara",
      "activities": [
        "Sarapan santai dan check-out dari hotel",
        "Mengunjungi Pura Tanah Lot yang berdiri megah di atas batu karang",
        "Berburu oleh-oleh khas Bali di pusat kerajinan dan pie susu",
        "Pengantaran kembali ke Bandara Ngurah Rai atau hotel area Bali"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Mobil privat ber-AC dengan driver pariwisata dan BBM",
      "Menginap 2 malam di hotel bintang 4 area Kuta atau Seminyak",
      "Tiket fast boat pulang-pergi Sanur ke Nusa Penida",
      "Tiket masuk objek wisata dan pertunjukan Tari Kecak",
      "Perlengkapan snorkeling dan guide lokal Nusa Penida",
      "Makan pagi, makan siang, dan makan malam sesuai itinerary",
      "Air mineral, parkir, tol, dan dokumentasi foto"
    ],
    "exclude": [
      "Tiket pesawat menuju dan dari Bali",
      "Wahana watersport di Tanjung Benoa",
      "Pengeluaran pribadi dan belanja oleh-oleh",
      "Tipping sukarela untuk driver dan guide",
      "Asuransi perjalanan tambahan"
    ]
  }'::jsonb
),
(
  'Sailing Komodo & Labuan Bajo',
  'sailing-komodo-labuan-bajo',
  'Labuan Bajo',
  3,
  3600000,
  NULL,
  NULL,
  NULL,
  'Berlayar di atas kapal Phinisi melewati gugusan pulau Labuan Bajo, trekking di Puncak Padar, dan bertemu langsung dengan Komodo di habitat aslinya. Paket sailing 3 hari 2 malam ini menghadirkan pengalaman liveaboard lengkap dengan kru profesional, chef, dan spot snorkeling terbaik di Taman Nasional Komodo.',
  'https://images.pexels.com/photos/37875517/pexels-photo-37875517.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  true,
  '[
    {
      "day": 1,
      "title": "Boarding Kapal Phinisi & Sunset Pulau Kalong",
      "activities": [
        "Penjemputan di Bandara Komodo dan transfer ke Pelabuhan Labuan Bajo",
        "Welcome drink, briefing keselamatan, dan pengenalan kabin kapal",
        "Berlayar menuju Pulau Kelor untuk trekking dan foto lanskap",
        "Snorkeling perdana di perairan jernih sekitar Labuan Bajo",
        "Menikmati sunset di Pulau Kalong saat ribuan kelelawar terbang"
      ]
    },
    {
      "day": 2,
      "title": "Puncak Padar, Pink Beach & Pulau Komodo",
      "activities": [
        "Trekking subuh ke Puncak Padar menyambut matahari terbit",
        "Berenang dan berfoto di Pink Beach yang berpasir merah muda",
        "Eksplorasi Pulau Komodo bersama Ranger terlatih",
        "Berenang di Taka Makassar dan snorkeling bersama Manta Ray",
        "Makan malam di atas kapal sambil menikmati langit berbintang"
      ]
    },
    {
      "day": 3,
      "title": "Pulau Kanawa & Kembali ke Labuan Bajo",
      "activities": [
        "Sarapan pagi dan snorkeling di terumbu karang Pulau Kanawa",
        "Bersantai di dek kapal sambil menikmati panorama kepulauan",
        "Berlayar kembali ke Pelabuhan Labuan Bajo",
        "Makan siang, check-out kapal, dan pengantaran ke bandara atau hotel"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Kabin ber-AC di kapal Phinisi semi-luxury selama 2 malam",
      "Kapten, kru kapal, chef, dan guide profesional",
      "Makan pagi, siang, dan malam dengan menu Nusantara segar",
      "Peralatan snorkeling lengkap: masker, snorkel, dan fin",
      "Dokumentasi foto dan video drone selama perjalanan",
      "Antar-jemput Bandara Komodo atau hotel ke pelabuhan",
      "Air mineral, kopi, teh, dan camilan di atas kapal"
    ],
    "exclude": [
      "Tiket penerbangan menuju dan dari Labuan Bajo",
      "Tiket masuk Taman Nasional Komodo dan retribusi ranger",
      "Laundry, alkohol, dan minuman kemasan pribadi",
      "Pengeluaran pribadi dan belanja suvenir",
      "Tipping sukarela untuk kru kapal"
    ]
  }'::jsonb
),
(
  'Pesona Budaya Yogyakarta & Borobudur',
  'pesona-budaya-yogyakarta-borobudur',
  'Yogyakarta',
  3,
  1650000,
  NULL,
  NULL,
  NULL,
  'Saksikan kemegahan Candi Borobudur di pagi hari, rasakan adrenalin Lava Tour Merapi, dan telusuri jejak budaya Keraton Yogyakarta. Paket 3 hari 2 malam ini mempertemukan wisata sejarah, kuliner legendaris, dan keramahan khas Jogja dalam itinerary yang santai namun berkesan.',
  'https://images.pexels.com/photos/6109263/pexels-photo-6109263.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  false,
  '[
    {
      "day": 1,
      "title": "Kedatangan, Malioboro & Kuliner Gudeg",
      "activities": [
        "Penjemputan di Bandara YIA atau Stasiun Tugu Yogyakarta",
        "Check-in hotel dan makan siang gudeg khas Jogja",
        "Menjelajahi Keraton Ngayogyakarta dan Tamansari Water Castle",
        "Jalan santai di pedestrian Malioboro dan berburu oleh-oleh",
        "Makan malam mandiri di kawasan Kota Tua Yogyakarta"
      ]
    },
    {
      "day": 2,
      "title": "Borobudur, Lava Tour Merapi & Prambanan",
      "activities": [
        "Berangkat dini hari menuju Punthuk Setumbu untuk golden sunrise",
        "Mengunjungi Candi Borobudur bersama guide budaya",
        "Makan siang di rumah makan tradisional dengan pemandangan sawah",
        "Lava Tour Jeep Merapi melewati Bunker Kaliadem dan Kali Kuning",
        "Menikmati sunset di Candi Prambanan sebelum kembali ke hotel"
      ]
    },
    {
      "day": 3,
      "title": "Kraton, Tamansari & Pusat Oleh-oleh",
      "activities": [
        "Sarapan pagi dan check-out hotel",
        "Mengunjungi sentra kerajinan perak Kotagede dan batik Jogja",
        "Mencicipi bakpia hangat di pusat oleh-oleh khas Yogyakarta",
        "Pengantaran ke Bandara YIA atau Stasiun Tugu"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Mobil privat ber-AC dengan driver ramah dan BBM",
      "Menginap 2 malam di hotel nyaman dekat pusat kota",
      "Tiket masuk Candi Borobudur dan Candi Prambanan",
      "Jeep 4x4 untuk Lava Tour Merapi rute medium",
      "Guide budaya lokal di Borobudur dan Prambanan",
      "Sarapan hotel 2 kali dan makan siang sesuai itinerary",
      "Antar-jemput bandara atau stasiun, parkir, dan air mineral"
    ],
    "exclude": [
      "Tiket pesawat atau kereta menuju Yogyakarta",
      "Naik ke struktur atas stupa Borobudur sesuai kuota UNESCO",
      "Makan malam dan pengeluaran pribadi",
      "Belanja batik, perak, dan oleh-oleh",
      "Tipping sukarela untuk driver dan guide"
    ]
  }'::jsonb
),
(
  'Golden Sunrise Dieng Plateau',
  'golden-sunrise-dieng-plateau',
  'Wonosobo',
  2,
  950000,
  NULL,
  NULL,
  NULL,
  'Kejar momen golden sunrise dari Bukit Sikunir, hirup udara sejuk dataran tinggi Dieng, dan nikmati pesona Telaga Warna serta Kawah Sikidang. Paket 2 hari 1 malam ini cocok untuk pelancong yang ingin melepas penat dengan panorama pegunungan Jawa Tengah yang menenangkan.',
  'https://images.pexels.com/photos/38169854/pexels-photo-38169854.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  false,
  '[
    {
      "day": 1,
      "title": "Kedatangan, Telaga Warna & Kawah Sikidang",
      "activities": [
        "Penjemputan di Stasiun Wonosobo atau titik temu kota",
        "Mengunjungi Telaga Warna dan Telaga Pengilon yang berwarna-warni",
        "Melihat semburan uap Kawah Sikidang dari dekat",
        "Eksplorasi Kompleks Candi Arjuna di Dataran Tinggi Dieng",
        "Check-in hotel, makan malam mandiri, dan istirahat agar bugar besok pagi"
      ]
    },
    {
      "day": 2,
      "title": "Golden Sunrise Sikunir & Kembali ke Wonosobo",
      "activities": [
        "03.30 - Berangkat menuju titik awal trekking Bukit Sikunir",
        "04.30 - Trekking singkat menuju puncak bersama guide lokal",
        "05.30 - Menikmati golden sunrise dengan latar Gunung Sindoro dan Sumbing",
        "07.30 - Turun melewati Telaga Cebong dan sarapan pagi",
        "09.30 - Berburu kentang Dieng dan oleh-oleh khas pegunungan",
        "12.00 - Check-out dan pengantaran kembali ke Wonosobo"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Mobil privat ber-AC dengan driver dan BBM",
      "Menginap 1 malam di hotel atau homestay nyaman di Dieng",
      "Tiket masuk Telaga Warna, Kawah Sikidang, dan Candi Arjuna",
      "Guide lokal untuk trekking Bukit Sikunir",
      "Sarapan pagi dan air mineral selama perjalanan",
      "Antar-jemput Stasiun Wonosobo dan parkir"
    ],
    "exclude": [
      "Tiket pesawat atau kereta menuju Wonosobo",
      "Makan siang dan makan malam di luar paket",
      "Sewa jaket tebal, sarung tangan, dan topi",
      "Pengeluaran pribadi dan belanja oleh-oleh",
      "Tipping sukarela untuk guide dan driver"
    ]
  }'::jsonb
),
(
  'Jelajah Pulau Belitung Laskar Pelangi',
  'jelajah-pulau-belitung-laskar-pelangi',
  'Belitung',
  3,
  2150000,
  NULL,
  NULL,
  NULL,
  'Telusuri Pantai Tanjung Tinggi yang ikonik, jelajahi pulau-pulau kecil dengan perahu, dan rasakan nuansa Laskar Pelangi di Museum Kata Andrea Hirata. Paket 3 hari 2 malam ini menyuguhkan pantai berpasir putih, batu granit raksasa, dan kuliner seafood Belitung yang menggoda selera.',
  'https://images.pexels.com/photos/11539005/pexels-photo-11539005.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  true,
  false,
  '[
    {
      "day": 1,
      "title": "Kedatangan, Pantai Tanjung Tinggi & Burong Mandi",
      "activities": [
        "Penjemputan di Bandara H.A.S. Hanandjoeddin Belitung",
        "Makan siang seafood khas Belitung di tepi pantai",
        "Menjelajahi batu granit raksasa di Pantai Tanjung Tinggi",
        "Bersantai dan berfoto di Pantai Burong Mandi",
        "Check-in hotel dan makan malam di kawasan Tanjung Pandan"
      ]
    },
    {
      "day": 2,
      "title": "Island Hopping Kepayang, Lengkuas & Pulau Pasir",
      "activities": [
        "Sarapan pagi lalu menuju dermaga untuk island hopping",
        "Menjelajahi Pulau Kepayang dan hutan bakau di sekitarnya",
        "Melihat ikonik Mercusuar Pulau Lengkuas dari dekat",
        "Snorkeling di perairan jernih dan bermain di Pulau Pasir",
        "Kembali ke darat, makan malam, dan istirahat di hotel"
      ]
    },
    {
      "day": 3,
      "title": "Museum Kata Andrea Hirata & Pusat Oleh-oleh",
      "activities": [
        "Sarapan pagi dan check-out hotel",
        "Mengunjungi Museum Kata Andrea Hirata di Gantong",
        "Foto di Kampoeng Reklamasi dan berburu oleh-oleh khas Belitung",
        "Makan siang sebelum pengantaran ke Bandara H.A.S. Hanandjoeddin"
      ]
    }
  ]'::jsonb,
  '{
    "include": [
      "Mobil privat ber-AC dengan driver dan BBM",
      "Menginap 2 malam di hotel nyaman area Tanjung Pandan",
      "Perahu untuk island hopping Kepayang, Lengkuas, dan Pulau Pasir",
      "Tiket masuk Pantai Tanjung Tinggi, Burong Mandi, dan Museum Kata",
      "Peralatan snorkeling dan guide lokal selama island hopping",
      "Sarapan hotel 2 kali, makan siang, dan makan malam sesuai itinerary",
      "Antar-jemput bandara, parkir, dan air mineral"
    ],
    "exclude": [
      "Tiket pesawat menuju dan dari Belitung",
      "Wahana watersport dan aktivitas opsional di pantai",
      "Pengeluaran pribadi dan belanja oleh-oleh",
      "Tipping sukarela untuk guide, driver, dan kru perahu",
      "Asuransi perjalanan tambahan"
    ]
  }'::jsonb
)
ON CONFLICT DO NOTHING;
