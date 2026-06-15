import type {
  Kriteria,
  Alternatif,
  Penilaian,
  MatriksKeputusan,
  MatriksNormalisasi,
  NilaiPreferensi,
  SAWResult,
} from '@/types';

export function buildMatriksKeputusan(penilaian: Penilaian[]): MatriksKeputusan {
  const matrix: MatriksKeputusan = {};

  for (const p of penilaian) {
    if (!matrix[p.alternatif_id]) {
      matrix[p.alternatif_id] = {};
    }
    matrix[p.alternatif_id][p.kriteria_id] = Number(p.nilai);
  }

  return matrix;
}

export function getMinMaxPerKriteria(
  matrix: MatriksKeputusan,
  kriteria: Kriteria[]
): { min: Record<string, number>; max: Record<string, number> } {
  const min: Record<string, number> = {};
  const max: Record<string, number> = {};

  for (const k of kriteria) {
    const values = Object.values(matrix)
      .map((row) => row[k.id])
      .filter((v) => v !== undefined && !isNaN(v));

    if (values.length === 0) continue;

    min[k.id] = Math.min(...values);
    max[k.id] = Math.max(...values);
  }

  return { min, max };
}

// Benefit: r_ij = x_ij / max(x_j)
// Cost:    r_ij = min(x_j) / x_ij
export function normalizeMatriks(
  matrix: MatriksKeputusan,
  kriteria: Kriteria[],
  min: Record<string, number>,
  max: Record<string, number>
): MatriksNormalisasi {
  const rMatrix: MatriksNormalisasi = {};

  for (const [altId, row] of Object.entries(matrix)) {
    rMatrix[altId] = {};

    for (const k of kriteria) {
      const nilai = row[k.id];
      if (nilai === undefined || isNaN(nilai)) {
        rMatrix[altId][k.id] = 0;
        continue;
      }

      if (k.tipe === 'benefit') {
        const maxVal = max[k.id];
        rMatrix[altId][k.id] = maxVal !== 0 ? nilai / maxVal : 0;
      } else {
        const minVal = min[k.id];
        rMatrix[altId][k.id] = nilai !== 0 ? minVal / nilai : 0;
      }

      rMatrix[altId][k.id] = parseFloat(rMatrix[altId][k.id].toFixed(4));
    }
  }

  return rMatrix;
}

// V_i = Σ (w_j × r_ij)
export function hitungNilaiPreferensi(
  rMatrix: MatriksNormalisasi,
  kriteria: Kriteria[],
  alternatif: Alternatif[]
): NilaiPreferensi[] {
  const results: NilaiPreferensi[] = [];

  for (const alt of alternatif) {
    const row = rMatrix[alt.id];
    if (!row) continue;

    const breakdown: Record<string, number> = {};
    let total = 0;

    for (const k of kriteria) {
      const r = row[k.id] ?? 0;
      const contribution = parseFloat((k.bobot * r).toFixed(4));
      breakdown[k.id] = contribution;
      total += contribution;
    }

    results.push({
      alternatif: alt,
      nilai_v: parseFloat(total.toFixed(4)),
      ranking: 0,
      breakdown,
    });
  }

  results.sort((a, b) => b.nilai_v - a.nilai_v);
  results.forEach((r, idx) => {
    r.ranking = idx + 1;
  });

  return results;
}

export function runSAW(
  penilaian: Penilaian[],
  kriteria: Kriteria[],
  alternatif: Alternatif[]
): SAWResult {
  const sortedKriteria = [...kriteria].sort((a, b) => a.kode.localeCompare(b.kode));
  const sortedAlternatif = [...alternatif].sort((a, b) => a.kode.localeCompare(b.kode));

  const matriks_keputusan = buildMatriksKeputusan(penilaian);
  const { min, max } = getMinMaxPerKriteria(matriks_keputusan, sortedKriteria);
  const matriks_normalisasi = normalizeMatriks(matriks_keputusan, sortedKriteria, min, max);
  const nilai_preferensi = hitungNilaiPreferensi(matriks_normalisasi, sortedKriteria, sortedAlternatif);

  return {
    kriteria: sortedKriteria,
    alternatif: sortedAlternatif,
    matriks_keputusan,
    matriks_normalisasi,
    nilai_preferensi,
    min_per_kriteria: min,
    max_per_kriteria: max,
  };
}

export function formatNilai(nilai: number, desimal = 4): string {
  return nilai.toFixed(desimal);
}

export function formatPersen(nilai: number): string {
  return `${(nilai * 100).toFixed(1)}%`;
}
