-- Data awal DSS Sistem Pendingin Hasil Panen
-- Jalankan file ini setelah schema.sql berhasil dieksekusi

-- Kriteria penilaian (total bobot: 0.25 + 0.20 + 0.20 + 0.20 + 0.15 = 1.00)
INSERT INTO kriteria (kode, nama, tipe, bobot, satuan, keterangan) VALUES
  ('C1', 'Konsumsi Energi',       'cost',    0.25, 'kWh/hari',       'Jumlah energi yang dikonsumsi sistem per hari. Semakin kecil semakin baik.'),
  ('C2', 'Kapasitas Pendinginan', 'benefit', 0.20, 'kg/hari',        'Kapasitas hasil panen yang bisa didinginkan per hari. Semakin besar semakin baik.'),
  ('C3', 'Biaya Operasional',     'cost',    0.20, 'Ribu Rp/bulan',  'Total biaya operasional bulanan sistem. Semakin kecil semakin baik.'),
  ('C4', 'Stabilitas Suhu',       'benefit', 0.20, 'Skor (1-100)',   'Kemampuan mempertahankan suhu optimal. Semakin besar semakin baik.'),
  ('C5', 'Efisiensi Sistem',      'benefit', 0.15, 'Skor (1-100)',   'Efisiensi konversi energi menjadi pendinginan. Semakin besar semakin baik.');

-- Alternatif teknologi pendingin berbasis energi terbarukan
INSERT INTO alternatif (kode, nama, deskripsi) VALUES
  ('A1', 'Cold Storage Tenaga Surya',
   'Sistem penyimpanan dingin yang menggunakan panel surya sebagai sumber energi utama. Cocok untuk daerah terpencil dengan paparan sinar matahari tinggi.'),
  ('A2', 'Pendingin Evaporatif Hemat Energi',
   'Teknologi pendinginan berbasis evaporasi air yang sangat hemat energi. Efektif di daerah dengan kelembaban udara rendah hingga sedang.'),
  ('A3', 'Sistem Pendingin Hybrid Surya-Listrik',
   'Kombinasi tenaga surya dan listrik PLN sebagai backup. Memberikan keandalan tinggi dengan fleksibilitas sumber energi ganda.'),
  ('A4', 'Pendingin Berbasis Baterai Energi Terbarukan',
   'Sistem pendingin yang ditenagai baterai yang diisi dari sumber terbarukan (surya/angin). Portabel dan dapat beroperasi 24 jam tanpa PLN.');

-- Penilaian A1: Cold Storage Tenaga Surya
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A1', 'C1', 45),
  ('A1', 'C2', 2000),
  ('A1', 'C3', 850),
  ('A1', 'C4', 85),
  ('A1', 'C5', 78)
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- Penilaian A2: Pendingin Evaporatif Hemat Energi
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A2', 'C1', 18),
  ('A2', 'C2', 800),
  ('A2', 'C3', 300),
  ('A2', 'C4', 62),
  ('A2', 'C5', 70)
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- Penilaian A3: Sistem Pendingin Hybrid Surya-Listrik
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A3', 'C1', 60),
  ('A3', 'C2', 3000),
  ('A3', 'C3', 1200),
  ('A3', 'C4', 92),
  ('A3', 'C5', 88)
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;

-- Penilaian A4: Pendingin Berbasis Baterai Energi Terbarukan
INSERT INTO penilaian (alternatif_id, kriteria_id, nilai)
SELECT a.id, k.id, v.nilai
FROM (VALUES
  ('A4', 'C1', 30),
  ('A4', 'C2', 1200),
  ('A4', 'C3', 650),
  ('A4', 'C4', 80),
  ('A4', 'C5', 82)
) AS v(kode_a, kode_k, nilai)
JOIN alternatif a ON a.kode = v.kode_a
JOIN kriteria k ON k.kode = v.kode_k;
