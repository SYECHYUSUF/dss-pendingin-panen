# DSS Pemilihan Sistem Pendingin Hasil Panen

Aplikasi web Decision Support System (DSS) untuk membantu pengambilan keputusan dalam memilih teknologi pendingin hasil panen berbasis energi terbarukan. Sistem menggunakan metode **Simple Additive Weighting (SAW)** untuk mengevaluasi dan meranking alternatif berdasarkan kriteria yang telah ditentukan.

Dibangun sebagai tugas Project-Based Learning mata kuliah Decision Support System — Kelompok 18.

---

## Fitur Utama

- Manajemen data kriteria penilaian dengan validasi total bobot (harus = 100%)
- Manajemen data alternatif teknologi pendingin
- Input matriks penilaian dengan tampilan grid yang intuitif
- Kalkulasi SAW secara transparan: Matriks Keputusan → Normalisasi → Nilai Preferensi
- Hasil perankingan dengan penanda rekomendasi terbaik
- Tooltip formula per sel di tabel normalisasi
- Sidebar responsif dengan mode collapse untuk desktop dan drawer untuk mobile

## Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript |
| Styling | Tailwind CSS v4, Custom CSS |
| Database | Supabase (PostgreSQL) |
| Icon | Lucide React |

## Struktur Proyek

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx               # Dashboard
│   ├── kriteria/page.tsx      # Manajemen kriteria
│   ├── alternatif/page.tsx    # Manajemen alternatif
│   ├── penilaian/page.tsx     # Input penilaian
│   └── perhitungan/page.tsx   # Proses & hasil SAW
├── components/
│   └── layout/
│       ├── Sidebar.tsx
│       └── MainWrapper.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── saw/
│       └── calculator.ts      # Engine perhitungan SAW
└── types/
    └── index.ts

supabase/
├── schema.sql                 # DDL tabel + RLS
└── seed.sql                   # Data awal (4 alternatif, 5 kriteria)
```

## Memulai

### Prasyarat

- Node.js >= 18
- Akun Supabase (gratis di [supabase.com](https://supabase.com))

### 1. Clone dan install dependensi

```bash
git clone <repo-url>
cd aidil
npm install
```

### 2. Setup Supabase

Buat project baru di [supabase.com](https://supabase.com), lalu buka **SQL Editor** dan jalankan secara berurutan:

1. `supabase/schema.sql` — membuat tabel dan konfigurasi RLS
2. `supabase/seed.sql` — mengisi data awal

### 3. Konfigurasi environment

Buat file `.env.local` di root project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Nilai keduanya tersedia di: Supabase Dashboard → **Project Settings → API**.

### 4. Jalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

---

## Alur Penggunaan

1. **Dashboard** — lihat ringkasan sistem dan navigasi antar modul
2. **Kriteria** — tambah atau edit kriteria beserta tipe (Cost/Benefit) dan bobot
3. **Alternatif** — tambah atau edit teknologi pendingin yang akan dievaluasi
4. **Penilaian** — isi nilai pada setiap sel matriks keputusan
5. **Perhitungan** — lihat proses SAW secara penuh: Matriks X → Normalisasi R → Nilai V → Ranking

---

## Metode SAW

Normalisasi nilai per kriteria:

```
Benefit : r_ij = x_ij / max(x_j)
Cost    : r_ij = min(x_j) / x_ij
```

Nilai preferensi akhir:

```
V_i = Σ (w_j × r_ij)
```

Alternatif dengan nilai **V** tertinggi menjadi rekomendasi utama.

---

## Data Bawaan (seed.sql)

**Alternatif:**

| Kode | Nama |
|---|---|
| A1 | Cold Storage Tenaga Surya |
| A2 | Pendingin Evaporatif Hemat Energi |
| A3 | Sistem Pendingin Hybrid Surya-Listrik |
| A4 | Pendingin Berbasis Baterai Energi Terbarukan |

**Kriteria:**

| Kode | Nama | Tipe | Bobot |
|---|---|---|---|
| C1 | Konsumsi Energi | Cost | 25% |
| C2 | Kapasitas Pendinginan | Benefit | 20% |
| C3 | Biaya Operasional | Cost | 20% |
| C4 | Stabilitas Suhu | Benefit | 20% |
| C5 | Efisiensi Sistem | Benefit | 15% |

---

## Catatan Build (macOS Apple Silicon)

Next.js 16 menggunakan Turbopack secara default, namun native bindings untuk ARM64 belum stabil. Script `dev` dan `build` sudah dikonfigurasi menggunakan Webpack:

```bash
next dev --webpack
next build --webpack
```

Warning `Attempted to load @next/swc-darwin-arm64` yang muncul di terminal tidak mempengaruhi fungsi aplikasi.
