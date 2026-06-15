-- ============================================================
-- SEED DATA — DSS Sistem Pendingin Hasil Panen
-- Jalankan SETELAH schema.sql
-- ============================================================

-- ============================================================
-- KRITERIA (C1-C5)
-- Total bobot: 0.25 + 0.20 + 0.20 + 0.20 + 0.15 = 1.00
-- ============================================================
INSERT INTO kriteria (kode, nama, tipe, bobot, satuan, keterangan) VALUES
  ('C1', 'Konsumsi Energi',    'cost',    0.25, 'kWh/hari',  'Jumlah energi yang dikonsumsi sistem per hari. Semakin kecil semakin baik.'),
  ('C2', 'Kapasitas Pendinginan', 'benefit', 0.20, 'kg/hari', 'Kapasitas hasil panen yang bisa didinginkan per hari. Semakin besar semakin baik.'),
  ('C3', 'Biaya Operasional',  'cost',    0.20, 'Ribu Rp/bulan', 'Total biaya operasional bulanan sistem. Semakin kecil semakin baik.'),
  ('C4', 'Stabilitas Suhu',    'benefit', 0.20, 'Skor (1-100)', 'Kemampuan mempertahankan suhu optimal. Semakin besar semakin baik.'),
  ('C5', 'Efisiensi Sistem',   'benefit', 0.15, 'Skor (1-100)', 'Efisiensi konversi energi menjadi pendinginan. Semakin besar semakin baik.');

-- ============================================================
-- ALTERNATIF (A1-A4)
-- ============================================================
INSERT INTO alternatif (kode, nama, deskripsi) VALUES
  ('A1', 'Cold Storage Tenaga Surya',
   'Sistem penyimpanan dingin yang menggunakan panel surya sebagai sumber energi utama. Cocok untuk daerah terpencil dengan paparan sinar matahari tinggi.'),
  ('A2', 'Pendingin Evaporatif Hemat Energi',
   'Teknologi pendinginan berbasis evaporasi air yang sangat hemat energi. Efektif di daerah dengan kelembaban udara rendah hingga sedang.'),
  ('A3', 'Sistem Pendingin Hybrid Surya-Listrik',
   'Kombinasi tenaga surya dan listrik PLN sebagai backup. Memberikan keandalan tinggi dengan fleksibilitas sumber energi ganda.'),
  ('A4', 'Pendingin Berbasis Baterai Energi Terbarukan',
   'Sistem pendingin yang ditenagai baterai yang diisi dari sumber terbarukan (surya/angin). Portabel dan dapat beroperasi 24 jam tanpa PLN.');

-- ============================================================
-- PENILAIAN (Matriks Keputusan)
-- Nilai berdasarkan referensi teknis sistem pendingin terbarukan
-- ============================================================

-- Ambil ID kriteria dan alternatif untuk referensi
-- Format: (alternatif, kriteria, nilai)

-- A1: Cold Storage Tenaga Surya
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A1', 'C1', 45),   -- Konsumsi Energi: 45 kWh/hari
  ('A1', 'C2', 2000), -- Kapasitas: 2000 kg/hari
  ('A1', 'C3', 850),  -- Biaya Op: 850 ribu/bulan
  ('A1', 'C4', 85),   -- Stabilitas Suhu: 85/100
  ('A1', 'C5', 78)    -- Efisiensi: 78/100
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- A2: Pendingin Evaporatif Hemat Energi
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A2', 'C1', 18),   -- Konsumsi Energi: 18 kWh/hari (paling hemat)
  ('A2', 'C2', 800),  -- Kapasitas: 800 kg/hari
  ('A2', 'C3', 300),  -- Biaya Op: 300 ribu/bulan (termurah)
  ('A2', 'C4', 62),   -- Stabilitas Suhu: 62/100
  ('A2', 'C5', 70)    -- Efisiensi: 70/100
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- A3: Sistem Pendingin Hybrid Surya-Listrik
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A3', 'C1', 60),   -- Konsumsi Energi: 60 kWh/hari
  ('A3', 'C2', 3000), -- Kapasitas: 3000 kg/hari (terbesar)
  ('A3', 'C3', 1200), -- Biaya Op: 1200 ribu/bulan
  ('A3', 'C4', 92),   -- Stabilitas Suhu: 92/100 (terbaik)
  ('A3', 'C5', 88)    -- Efisiensi: 88/100 (terbaik)
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- A4: Pendingin Berbasis Baterai Energi Terbarukan
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A4', 'C1', 30),   -- Konsumsi Energi: 30 kWh/hari
  ('A4', 'C2', 1200), -- Kapasitas: 1200 kg/hari
  ('A4', 'C3', 650),  -- Biaya Op: 650 ribu/bulan
  ('A4', 'C4', 80),   -- Stabilitas Suhu: 80/100
  ('A4', 'C5', 82)    -- Efisiensi: 82/100
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;
