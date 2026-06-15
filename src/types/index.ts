export type TipeKriteria = 'cost' | 'benefit';

export interface Kriteria {
  id: string;
  kode: string;
  nama: string;
  tipe: TipeKriteria;
  bobot: number;
  satuan?: string;
  keterangan?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Alternatif {
  id: string;
  kode: string;
  nama: string;
  deskripsi?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Penilaian {
  id: string;
  alternatif_id: string;
  kriteria_id: string;
  nilai: number;
  created_at?: string;
  updated_at?: string;
}

/** matrix[alternatif_id][kriteria_id] = nilai */
export type MatriksKeputusan = Record<string, Record<string, number>>;

/** Nilai yang sudah dinormalisasi ke rentang [0, 1] */
export type MatriksNormalisasi = Record<string, Record<string, number>>;

export interface NilaiPreferensi {
  alternatif: Alternatif;
  nilai_v: number;
  ranking: number;
  breakdown: Record<string, number>;
}

export interface SAWResult {
  kriteria: Kriteria[];
  alternatif: Alternatif[];
  matriks_keputusan: MatriksKeputusan;
  matriks_normalisasi: MatriksNormalisasi;
  nilai_preferensi: NilaiPreferensi[];
  min_per_kriteria: Record<string, number>;
  max_per_kriteria: Record<string, number>;
}

export interface KriteriaFormData {
  kode: string;
  nama: string;
  tipe: TipeKriteria;
  bobot: number;
  satuan?: string;
  keterangan?: string;
}

export interface AlternatifFormData {
  kode: string;
  nama: string;
  deskripsi?: string;
}

export interface PenilaianFormData {
  alternatif_id: string;
  kriteria_id: string;
  nilai: number;
}
