'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Calculator,
  Trophy,
  Star,
  TrendingUp,
  TrendingDown,
  Info,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { runSAW, formatNilai } from '@/lib/saw/calculator';
import type { Kriteria, Alternatif, Penilaian, SAWResult } from '@/types';

export default function PerhitunganPage() {
  const supabase = createClient();
  const [result, setResult] = useState<SAWResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFormula, setShowFormula] = useState(true);

  const fetchAndCalculate = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [{ data: k }, { data: a }, { data: p }] = await Promise.all([
        supabase.from('kriteria').select('*').order('kode'),
        supabase.from('alternatif').select('*').order('kode'),
        supabase.from('penilaian').select('*'),
      ]);

      if (!k?.length || !a?.length || !p?.length) {
        setError('Data belum lengkap. Pastikan kriteria, alternatif, dan penilaian sudah diisi.');
        setLoading(false);
        return;
      }

      const sawResult = runSAW(
        p as Penilaian[],
        k as Kriteria[],
        a as Alternatif[]
      );
      setResult(sawResult);
    } catch (e) {
      setError('Terjadi kesalahan saat menghitung. Silakan coba lagi.');
      console.error(e);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { fetchAndCalculate(); }, [fetchAndCalculate]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '16px' }}>
        <div className="loading-spinner" style={{ width: '36px', height: '36px' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Menghitung SAW...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div className="section-icon"><Calculator size={18} /></div>
            <h1 className="page-title">Perhitungan SAW</h1>
          </div>
        </div>
        <div
          style={{
            background: 'rgba(248,113,113,0.08)',
            border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: '16px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            textAlign: 'center',
          }}
        >
          <AlertCircle size={36} color="var(--cost-color)" />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: 'var(--cost-color)' }}>
              Data Belum Lengkap
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{error}</p>
          </div>
          <button className="btn btn-primary" onClick={fetchAndCalculate}>
            <RefreshCw size={15} /> Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const { kriteria, alternatif, matriks_keputusan, matriks_normalisasi, nilai_preferensi, min_per_kriteria, max_per_kriteria } = result;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div className="section-icon"><Calculator size={18} /></div>
              <h1 className="page-title">Perhitungan SAW</h1>
            </div>
            <p className="page-subtitle">
              Simple Additive Weighting — Proses matematika ditampilkan secara transparan dan dapat diverifikasi.
            </p>
          </div>
          <button className="btn btn-secondary" onClick={fetchAndCalculate}>
            <RefreshCw size={15} />
            Hitung Ulang
          </button>
        </div>
      </div>

      {/* Formula Panel */}
      <div className="card animate-fade-in-up animate-delay-100" style={{ marginBottom: '28px' }}>
        <button
          onClick={() => setShowFormula(!showFormula)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Info size={16} color="var(--accent-bright)" />
            <span style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }}>
              Formulasi Metode SAW
            </span>
          </div>
          {showFormula ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </button>

        {showFormula && (
          <div style={{ marginTop: '20px', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              <div className="formula-box">
                <div className="formula-label">Step 1 — Normalisasi Benefit</div>
                r_ij = x_ij / max(x_j)
              </div>
              <div className="formula-box" style={{ borderLeftColor: 'var(--cost-color)', color: 'var(--cost-color)' }}>
                <div className="formula-label" >Step 2 — Normalisasi Cost</div>
                r_ij = min(x_j) / x_ij
              </div>
              <div className="formula-box" style={{ borderLeftColor: 'var(--rank-gold)', color: 'var(--rank-gold)' }}>
                <div className="formula-label">Step 3 — Nilai Preferensi</div>
                V_i = Σ (w_j × r_ij)
              </div>
            </div>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-secondary)', paddingTop: '4px' }}>
              <span><strong style={{ color: 'var(--text-primary)' }}>r_ij</strong> = nilai normalisasi</span>
              <span><strong style={{ color: 'var(--text-primary)' }}>x_ij</strong> = nilai awal</span>
              <span><strong style={{ color: 'var(--text-primary)' }}>w_j</strong> = bobot kriteria</span>
              <span><strong style={{ color: 'var(--text-primary)' }}>V_i</strong> = nilai preferensi akhir</span>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          TABLE 1: Matriks Keputusan (X)
          ============================================================ */}
      <div className="card animate-fade-in-up animate-delay-100" style={{ marginBottom: '28px' }}>
        <div className="section-header">
          <div className="section-icon" style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(99,102,241,0.25)', color: '#818cf8' }}>
            <Calculator size={18} />
          </div>
          <div>
            <h2 className="section-title">Tabel 1 — Matriks Keputusan (X)</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Nilai mentah/absolut setiap alternatif pada setiap kriteria
            </p>
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alternatif</th>
                {kriteria.map((k) => (
                  <th key={k.id} style={{ textAlign: 'center' }}>
                    <div style={{ color: 'var(--accent-bright)' }}>{k.kode}</div>
                    <div style={{ fontWeight: '400', fontSize: '11px', textTransform: 'none', letterSpacing: 'normal', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {k.nama}
                    </div>
                    <div style={{ marginTop: '4px' }}>
                      <span className={`badge ${k.tipe === 'benefit' ? 'badge-benefit' : 'badge-cost'}`} style={{ fontSize: '10px' }}>
                        {k.tipe === 'benefit' ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                        {k.tipe}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: '700', color: 'var(--accent-bright)', fontFamily: 'monospace' }}>{a.kode}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{a.nama}</div>
                  </td>
                  {kriteria.map((k) => {
                    const val = matriks_keputusan[a.id]?.[k.id] ?? 0;
                    const isMax = val === max_per_kriteria[k.id];
                    const isMin = val === min_per_kriteria[k.id];
                    return (
                      <td key={k.id} style={{ textAlign: 'center' }}>
                        <div className="tooltip-wrapper" style={{ justifyContent: 'center' }}>
                          <span
                            className={`font-mono ${isMax && k.tipe === 'benefit' ? 'cell-max' : ''} ${isMin && k.tipe === 'cost' ? 'cell-min' : ''}`}
                          >
                            {val.toLocaleString('id-ID')}
                          </span>
                          {(isMax || isMin) && (
                            <span className="tooltip-content">
                              {isMax ? `Max kolom ${k.kode}` : `Min kolom ${k.kode}`}
                            </span>
                          )}
                        </div>
                        {k.satuan && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{k.satuan}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Min/Max row */}
              <tr style={{ background: 'rgba(26,40,32,0.5)', borderTop: '1px solid var(--border-default)' }}>
                <td style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>Min / Max</td>
                {kriteria.map((k) => (
                  <td key={k.id} style={{ textAlign: 'center', fontSize: '12px' }}>
                    <div style={{ color: 'var(--cost-color)' }}>
                      min = <span className="font-mono">{min_per_kriteria[k.id]}</span>
                    </div>
                    <div style={{ color: 'var(--benefit-color)' }}>
                      max = <span className="font-mono">{max_per_kriteria[k.id]}</span>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================
          TABLE 2: Matriks Normalisasi (R)
          ============================================================ */}
      <div className="card animate-fade-in-up animate-delay-200" style={{ marginBottom: '28px' }}>
        <div className="section-header">
          <div className="section-icon" style={{ background: 'rgba(245,158,11,0.1)', borderColor: 'rgba(245,158,11,0.25)', color: '#f59e0b' }}>
            <TrendingUp size={18} />
          </div>
          <div>
            <h2 className="section-title">Tabel 2 — Matriks Normalisasi (R)</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Nilai ternormalisasi ke rentang [0, 1]. Hover sel untuk melihat formula yang digunakan.
            </p>
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alternatif</th>
                {kriteria.map((k) => (
                  <th key={k.id} style={{ textAlign: 'center' }}>
                    <div style={{ color: 'var(--accent-bright)' }}>{k.kode}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'none', letterSpacing: 'normal', fontWeight: '400' }}>
                      {k.tipe === 'benefit'
                        ? `x / max(${max_per_kriteria[k.id]})`
                        : `min(${min_per_kriteria[k.id]}) / x`}
                    </div>
                    <span className={`badge ${k.tipe === 'benefit' ? 'badge-benefit' : 'badge-cost'}`} style={{ fontSize: '10px', marginTop: '4px', display: 'inline-flex' }}>
                      {k.tipe}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: '700', color: 'var(--accent-bright)', fontFamily: 'monospace' }}>{a.kode}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{a.nama}</div>
                  </td>
                  {kriteria.map((k) => {
                    const rVal = matriks_normalisasi[a.id]?.[k.id] ?? 0;
                    const xVal = matriks_keputusan[a.id]?.[k.id] ?? 0;
                    const isOne = Math.abs(rVal - 1) < 0.0001;
                    const formula = k.tipe === 'benefit'
                      ? `${xVal} / ${max_per_kriteria[k.id]} = ${formatNilai(rVal)}`
                      : `${min_per_kriteria[k.id]} / ${xVal} = ${formatNilai(rVal)}`;

                    return (
                      <td key={k.id} style={{ textAlign: 'center' }}>
                        <div className="tooltip-wrapper" style={{ justifyContent: 'center' }}>
                          <span className={`font-mono ${isOne ? 'cell-one' : ''}`}>
                            {formatNilai(rVal)}
                          </span>
                          <span className="tooltip-content">{formula}</span>
                        </div>
                        {/* Mini progress bar */}
                        <div style={{ marginTop: '6px', padding: '0 4px' }}>
                          <div
                            style={{
                              height: '3px',
                              background: 'var(--bg-surface)',
                              borderRadius: '2px',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${rVal * 100}%`,
                                height: '100%',
                                background: isOne
                                  ? 'var(--accent-bright)'
                                  : k.tipe === 'benefit'
                                    ? 'var(--benefit-color)'
                                    : 'var(--cost-color)',
                                borderRadius: '2px',
                                transition: 'width 0.6s ease',
                              }}
                            />
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '16px', flexWrap: 'wrap', fontSize: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-bright)', display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--accent-bright)' }}>1.0000</strong> = nilai optimal (terbaik di kolom)
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
            Hover sel untuk melihat formula per-sel
          </div>
        </div>
      </div>

      {/* ============================================================
          TABLE 3: Hasil Perankingan (V)
          ============================================================ */}
      <div className="card animate-fade-in-up animate-delay-300">
        <div className="section-header">
          <div className="section-icon" style={{ background: 'rgba(245,158,11,0.12)', borderColor: 'rgba(245,158,11,0.3)', color: '#f59e0b' }}>
            <Trophy size={18} />
          </div>
          <div>
            <h2 className="section-title">Tabel 3 — Hasil Perankingan Akhir (V)</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              V_i = Σ(w_j × r_ij) — Diurutkan dari nilai preferensi tertinggi ke terendah
            </p>
          </div>
        </div>

        {/* Top recommendation highlight */}
        {nilai_preferensi[0] && (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(245,158,11,0.04))',
              border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: '14px',
              padding: '20px',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                background: 'rgba(245,158,11,0.2)',
                border: '2px solid rgba(245,158,11,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              className="pulse-glow"
            >
              <Trophy size={22} color="var(--rank-gold)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                <span className="badge badge-gold">
                  <Star size={10} />
                  Rekomendasi Utama
                </span>
                <span style={{ fontFamily: 'monospace', fontSize: '13px', color: 'var(--accent-bright)', fontWeight: '700' }}>
                  {nilai_preferensi[0].alternatif.kode}
                </span>
              </div>
              <div style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-primary)' }}>
                {nilai_preferensi[0].alternatif.nama}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '32px', fontWeight: '900', color: 'var(--rank-gold)', lineHeight: '1' }}>
                {formatNilai(nilai_preferensi[0].nilai_v)}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Nilai V tertinggi</div>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'center', width: '60px' }}>Rank</th>
                <th>Alternatif</th>
                {kriteria.map((k) => (
                  <th key={k.id} style={{ textAlign: 'center' }}>
                    <div style={{ color: 'var(--accent-bright)' }}>{k.kode}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '400', textTransform: 'none', letterSpacing: 'normal' }}>
                      w={k.bobot}
                    </div>
                  </th>
                ))}
                <th style={{ textAlign: 'center', borderLeft: '1px solid var(--border-default)' }}>
                  <div style={{ color: 'var(--rank-gold)' }}>V = Σ(w·r)</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '400' }}>Nilai Preferensi</div>
                </th>
                <th style={{ textAlign: 'center' }}>Visualisasi</th>
              </tr>
            </thead>
            <tbody>
              {nilai_preferensi.map((np, idx) => {
                const rankClass =
                  idx === 0 ? 'rank-badge-1' :
                  idx === 1 ? 'rank-badge-2' :
                  idx === 2 ? 'rank-badge-3' : 'rank-badge-other';

                const maxV = nilai_preferensi[0]?.nilai_v ?? 1;

                return (
                  <tr key={np.alternatif.id} className={idx === 0 ? 'rank-1' : ''}>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <span className={`rank-badge ${rankClass}`}>
                          {np.ranking}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div>
                          <div style={{ fontWeight: '700', color: idx === 0 ? 'var(--rank-gold)' : 'var(--accent-bright)', fontFamily: 'monospace' }}>
                            {np.alternatif.kode}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {np.alternatif.nama}
                          </div>
                        </div>
                        {idx === 0 && (
                          <span className="badge badge-gold" style={{ fontSize: '10px' }}>
                            <Star size={9} />
                            Terbaik
                          </span>
                        )}
                      </div>
                    </td>
                    {kriteria.map((k) => (
                      <td key={k.id} style={{ textAlign: 'center' }}>
                        <div className="tooltip-wrapper" style={{ justifyContent: 'center' }}>
                          <span className="font-mono" style={{ fontSize: '13px' }}>
                            {formatNilai(np.breakdown[k.id] ?? 0)}
                          </span>
                          <span className="tooltip-content">
                            {k.bobot} × {formatNilai(matriks_normalisasi[np.alternatif.id]?.[k.id] ?? 0)} = {formatNilai(np.breakdown[k.id] ?? 0)}
                          </span>
                        </div>
                      </td>
                    ))}
                    <td style={{ textAlign: 'center', borderLeft: '1px solid var(--border-default)' }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '16px',
                          fontWeight: '800',
                          color: idx === 0 ? 'var(--rank-gold)' : 'var(--text-primary)',
                        }}
                      >
                        {formatNilai(np.nilai_v)}
                      </span>
                    </td>
                    <td style={{ minWidth: '120px', padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="progress-bar-wrap" style={{ flex: 1 }}>
                          <div
                            className="progress-bar-fill"
                            style={{
                              width: `${(np.nilai_v / maxV) * 100}%`,
                              background: idx === 0
                                ? 'linear-gradient(90deg, #f59e0b, #fcd34d)'
                                : 'linear-gradient(90deg, var(--accent-primary), var(--accent-bright))',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', minWidth: '36px' }}>
                          {((np.nilai_v / maxV) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Breakdown info */}
        <div
          style={{
            marginTop: '20px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
          }}
        >
          <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Info size={14} color="var(--accent-bright)" />
            Catatan Perhitungan
          </div>
          <ul style={{ paddingLeft: '18px', lineHeight: '1.8' }}>
            <li>Nilai pada kolom C1–C5 di tabel ini adalah kontribusi masing-masing kriteria: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>w_j × r_ij</strong></li>
            <li>Hover setiap sel untuk melihat perhitungan detail: bobot × nilai_normalisasi</li>
            <li>Nilai V adalah jumlah semua kontribusi: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>V = Σ(w_j × r_ij)</strong></li>
            <li>Alternatif dengan V tertinggi merupakan rekomendasi terbaik</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
