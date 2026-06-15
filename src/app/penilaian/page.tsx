'use client';

import { useEffect, useState, useCallback } from 'react';
import { ClipboardList, Save, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Kriteria, Alternatif, Penilaian } from '@/types';

export default function PenilaianPage() {
  const supabase = createClient();
  const [kriteria, setKriteria] = useState<Kriteria[]>([]);
  const [alternatif, setAlternatif] = useState<Alternatif[]>([]);
  const [penilaian, setPenilaian] = useState<Penilaian[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // Local state: matrix[alternatif_id][kriteria_id] = nilai (string for input)
  const [matrix, setMatrix] = useState<Record<string, Record<string, string>>>({});

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [{ data: k }, { data: a }, { data: p }] = await Promise.all([
      supabase.from('kriteria').select('*').order('kode'),
      supabase.from('alternatif').select('*').order('kode'),
      supabase.from('penilaian').select('*'),
    ]);
    setKriteria(k ?? []);
    setAlternatif(a ?? []);
    setPenilaian(p ?? []);

    // Build matrix from existing data
    const m: Record<string, Record<string, string>> = {};
    for (const alt of a ?? []) {
      m[alt.id] = {};
      for (const kr of k ?? []) {
        const existing = (p ?? []).find(
          (x) => x.alternatif_id === alt.id && x.kriteria_id === kr.id
        );
        m[alt.id][kr.id] = existing ? String(existing.nilai) : '';
      }
    }
    setMatrix(m);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCellChange = (altId: string, krId: string, val: string) => {
    setMatrix((prev) => ({
      ...prev,
      [altId]: { ...prev[altId], [krId]: val },
    }));
    setSaved(false);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setError('');

    // Validate all cells filled
    for (const alt of alternatif) {
      for (const kr of kriteria) {
        const val = matrix[alt.id]?.[kr.id];
        if (!val || isNaN(parseFloat(val)) || parseFloat(val) < 0) {
          setError(`Nilai untuk ${alt.kode} - ${kr.kode} belum diisi atau tidak valid.`);
          setSaving(false);
          return;
        }
      }
    }

    // Upsert all values
    const upsertData = [];
    for (const alt of alternatif) {
      for (const kr of kriteria) {
        const existing = penilaian.find(
          (p) => p.alternatif_id === alt.id && p.kriteria_id === kr.id
        );
        upsertData.push({
          ...(existing ? { id: existing.id } : {}),
          alternatif_id: alt.id,
          kriteria_id: kr.id,
          nilai: parseFloat(matrix[alt.id][kr.id]),
        });
      }
    }

    const { error: err } = await supabase
      .from('penilaian')
      .upsert(upsertData, { onConflict: 'alternatif_id,kriteria_id' });

    if (err) {
      setError(err.message);
    } else {
      setSaved(true);
      fetchAll();
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
        <div className="loading-spinner" style={{ width: '32px', height: '32px' }} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div className="section-icon">
                <ClipboardList size={18} />
              </div>
              <h1 className="page-title">Input Penilaian</h1>
            </div>
            <p className="page-subtitle">
              Masukkan nilai setiap alternatif berdasarkan masing-masing kriteria. Nilai merupakan angka aktual/absolut.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleSaveAll}
            disabled={saving}
          >
            {saving ? (
              <div className="loading-spinner" style={{ width: '16px', height: '16px' }} />
            ) : (
              <Save size={16} />
            )}
            Simpan Semua Penilaian
          </button>
        </div>
      </div>

      {/* Info box */}
      <div
        className="card animate-fade-in-up animate-delay-100"
        style={{ marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}
      >
        <Info size={18} color="var(--accent-bright)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>
            Panduan Pengisian Matriks
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Masukkan nilai absolut/aktual untuk setiap sel. Sistem akan otomatis menormalisasi nilai
            berdasarkan tipe kriteria (Cost: min/nilai, Benefit: nilai/max) pada halaman Perhitungan SAW.
          </p>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="card animate-fade-in-up animate-delay-200">
        <div className="section-header">
          <div className="section-icon"><ClipboardList size={18} /></div>
          <div>
            <h2 className="section-title">Matriks Penilaian (X)</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {alternatif.length} alternatif × {kriteria.length} kriteria
            </p>
          </div>
        </div>

        {kriteria.length === 0 || alternatif.length === 0 ? (
          <div
            style={{
              background: 'rgba(248,113,113,0.08)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: '10px',
              padding: '16px',
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
              fontSize: '14px',
              color: 'var(--cost-color)',
            }}
          >
            <AlertCircle size={16} />
            Harap tambahkan data kriteria dan alternatif terlebih dahulu.
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ minWidth: '140px' }}>Alternatif</th>
                  {kriteria.map((k) => (
                    <th key={k.id} style={{ minWidth: '130px', textAlign: 'center' }}>
                      <div style={{ fontWeight: '700', color: 'var(--accent-bright)' }}>{k.kode}</div>
                      <div style={{ fontWeight: '500', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'none', letterSpacing: 'normal' }}>
                        {k.nama}
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <span className={`badge ${k.tipe === 'benefit' ? 'badge-benefit' : 'badge-cost'}`} style={{ fontSize: '10px' }}>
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
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{a.nama}</div>
                    </td>
                    {kriteria.map((k) => (
                      <td key={k.id} style={{ padding: '10px 12px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{
                            textAlign: 'center',
                            fontFamily: 'monospace',
                            fontWeight: '600',
                            padding: '8px 10px',
                            fontSize: '14px',
                          }}
                          placeholder="0"
                          value={matrix[a.id]?.[k.id] ?? ''}
                          onChange={(e) => handleCellChange(a.id, k.id, e.target.value)}
                          min="0"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Status messages */}
        {error && (
          <div
            style={{
              marginTop: '16px',
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '13px',
              color: 'var(--cost-color)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {saved && (
          <div
            style={{
              marginTop: '16px',
              background: 'rgba(52,211,153,0.1)',
              border: '1px solid rgba(52,211,153,0.2)',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '13px',
              color: 'var(--benefit-color)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <CheckCircle size={14} />
            Semua penilaian berhasil disimpan! Buka halaman Perhitungan SAW untuk melihat hasilnya.
          </div>
        )}

        {kriteria.length > 0 && alternatif.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button className="btn btn-primary" onClick={handleSaveAll} disabled={saving}>
              {saving ? (
                <div className="loading-spinner" style={{ width: '16px', height: '16px' }} />
              ) : (
                <Save size={16} />
              )}
              Simpan Semua Penilaian
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
