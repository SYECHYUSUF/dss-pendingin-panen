-- DSS Sistem Pendingin Hasil Panen (Energi Terbarukan)
-- Metode SAW | Supabase PostgreSQL

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabel kriteria penilaian
CREATE TABLE IF NOT EXISTS kriteria (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode VARCHAR(10) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  tipe VARCHAR(10) NOT NULL CHECK (tipe IN ('cost', 'benefit')),
  bobot NUMERIC(5, 4) NOT NULL CHECK (bobot > 0 AND bobot <= 1),
  satuan VARCHAR(50),
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel alternatif teknologi pendingin
CREATE TABLE IF NOT EXISTS alternatif (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode VARCHAR(10) NOT NULL UNIQUE,
  nama VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel penilaian (matriks keputusan)
CREATE TABLE IF NOT EXISTS penilaian (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alternatif_id UUID NOT NULL REFERENCES alternatif(id) ON DELETE CASCADE,
  kriteria_id UUID NOT NULL REFERENCES kriteria(id) ON DELETE CASCADE,
  nilai NUMERIC(10, 4) NOT NULL CHECK (nilai >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (alternatif_id, kriteria_id)
);

CREATE INDEX IF NOT EXISTS idx_penilaian_alternatif ON penilaian(alternatif_id);
CREATE INDEX IF NOT EXISTS idx_penilaian_kriteria ON penilaian(kriteria_id);

-- Trigger untuk auto-update kolom updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kriteria_updated_at
  BEFORE UPDATE ON kriteria
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_alternatif_updated_at
  BEFORE UPDATE ON alternatif
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_penilaian_updated_at
  BEFORE UPDATE ON penilaian
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (akses publik untuk keperluan demo akademik)
ALTER TABLE kriteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE alternatif ENABLE ROW LEVEL SECURITY;
ALTER TABLE penilaian ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on kriteria" ON kriteria FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on alternatif" ON alternatif FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on penilaian" ON penilaian FOR ALL USING (true) WITH CHECK (true);
