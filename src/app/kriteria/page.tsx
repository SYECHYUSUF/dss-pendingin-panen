'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  ListChecks,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Save,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Kriteria, KriteriaFormData } from '@/types';

const EMPTY_FORM: KriteriaFormData = {
  kode: '',
  nama: '',
  tipe: 'benefit',
  bobot: 0,
  satuan: '',
  keterangan: '',
};

export default function KriteriaPage() {
  const supabase = createClient();
  const [kriteria, setKriteria] = useState<Kriteria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<KriteriaFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchKriteria = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('kriteria')
      .select('*')
      .order('kode');
    setKriteria(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchKriteria();
  }, [fetchKriteria]);

  const totalBobot = kriteria.reduce((sum, k) => sum + Number(k.bobot), 0);

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowModal(true);
  };

  const openEdit = (k: Kriteria) => {
    setEditId(k.id);
    setForm({
      kode: k.kode,
      nama: k.nama,
      tipe: k.tipe,
      bobot: k.bobot,
      satuan: k.satuan ?? '',
      keterangan: k.keterangan ?? '',
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.kode || !form.nama || !form.bobot) {
      setError('Kode, nama, dan bobot wajib diisi.');
      return;
    }

    // Validate total bobot
    const otherTotal = kriteria
      .filter((k) => k.id !== editId)
      .reduce((sum, k) => sum + Number(k.bobot), 0);

    if (otherTotal + Number(form.bobot) > 1.0001) {
      setError(
        `Total bobot melebihi 1.0. Sisa bobot tersedia: ${(1 - otherTotal).toFixed(4)}`
      );
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      kode: form.kode.toUpperCase(),
      nama: form.nama,
      tipe: form.tipe,
      bobot: Number(form.bobot),
      satuan: form.satuan || null,
      keterangan: form.keterangan || null,
    };

    if (editId) {
      const { error: err } = await supabase
        .from('kriteria')
        .update(payload)
        .eq('id', editId);
      if (err) setError(err.message);
    } else {
      const { error: err } = await supabase.from('kriteria').insert(payload);
      if (err) setError(err.message);
    }

    setSaving(false);
    if (!error) {
      setShowModal(false);
      fetchKriteria();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('kriteria').delete().eq('id', id);
    setDeleteId(null);
    fetchKriteria();
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div className="section-icon">
                <ListChecks size={18} />
              </div>
              <h1 className="page-title">Manajemen Kriteria</h1>
            </div>
            <p className="page-subtitle">
              Kelola kriteria penilaian, tipe (Cost/Benefit), bobot, dan satuan. Total bobot harus = 1.00 (100%).
            </p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            Tambah Kriteria
          </button>
        </div>
      </div>

      {/* Bobot Summary */}
      <div
        className="card animate-fade-in-up animate-delay-100"
        style={{ marginBottom: '24px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontWeight: '700', fontSize: '15px' }}>Validasi Total Bobot</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Total bobot semua kriteria harus tepat 1.00 (100%)
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                fontSize: '28px',
                fontWeight: '800',
                color: Math.abs(totalBobot - 1) < 0.001 ? 'var(--benefit-color)' : 'var(--cost-color)',
              }}
            >
              {(totalBobot * 100).toFixed(1)}%
            </span>
            {Math.abs(totalBobot - 1) < 0.001 ? (
              <span className="badge badge-benefit">
                <Check size={10} />
                Valid
              </span>
            ) : (
              <span className="badge badge-cost">
                <AlertCircle size={10} />
                Belum Valid
              </span>
            )}
          </div>
        </div>
        <div className="progress-bar-wrap">
          <div
            className="progress-bar-fill"
            style={{
              width: `${Math.min(totalBobot * 100, 100)}%`,
              background: Math.abs(totalBobot - 1) < 0.001
                ? 'linear-gradient(90deg, var(--accent-primary), var(--accent-bright))'
                : 'linear-gradient(90deg, #f87171, #fca5a5)',
            }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card animate-fade-in-up animate-delay-200">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
            <div className="loading-spinner" />
          </div>
        ) : kriteria.length === 0 ? (
          <div className="empty-state">
            <ListChecks size={48} />
            <p style={{ fontSize: '15px', marginBottom: '8px' }}>Belum ada kriteria</p>
            <p style={{ fontSize: '13px' }}>Mulai dengan menambah kriteria pertama</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Kriteria</th>
                  <th>Tipe</th>
                  <th>Bobot</th>
                  <th>%</th>
                  <th>Satuan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {kriteria.map((k) => (
                  <tr key={k.id}>
                    <td>
                      <span className="font-mono">{k.kode}</span>
                    </td>
                    <td style={{ fontWeight: '500' }}>{k.nama}</td>
                    <td>
                      {k.tipe === 'benefit' ? (
                        <span className="badge badge-benefit">
                          <TrendingUp size={10} />
                          Benefit
                        </span>
                      ) : (
                        <span className="badge badge-cost">
                          <TrendingDown size={10} />
                          Cost
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="font-mono">{Number(k.bobot).toFixed(4)}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {(Number(k.bobot) * 100).toFixed(1)}%
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      {k.satuan ?? '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(k)}
                          title="Edit"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteId(k.id)}
                          title="Hapus"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '17px', fontWeight: '700' }}>
                {editId ? 'Edit Kriteria' : 'Tambah Kriteria'}
              </h2>
              <button
                className="btn btn-secondary btn-sm"
                style={{ padding: '6px' }}
                onClick={() => setShowModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Kode *</label>
                  <input
                    className="form-input"
                    placeholder="C1"
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value })}
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipe *</label>
                  <select
                    className="form-select"
                    value={form.tipe}
                    onChange={(e) => setForm({ ...form, tipe: e.target.value as 'cost' | 'benefit' })}
                  >
                    <option value="benefit">Benefit (Semakin besar semakin baik)</option>
                    <option value="cost">Cost (Semakin kecil semakin baik)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Nama Kriteria *</label>
                <input
                  className="form-input"
                  placeholder="contoh: Konsumsi Energi"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Bobot (0-1) *</label>
                  <input
                    className="form-input"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    placeholder="0.25"
                    value={form.bobot}
                    onChange={(e) => setForm({ ...form, bobot: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Satuan</label>
                  <input
                    className="form-input"
                    placeholder="kWh/hari"
                    value={form.satuan}
                    onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Keterangan</label>
                <input
                  className="form-input"
                  placeholder="Deskripsi singkat kriteria"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                />
              </div>

              {error && (
                <div
                  style={{
                    background: 'rgba(248,113,113,0.1)',
                    border: '1px solid rgba(248,113,113,0.2)',
                    borderRadius: '10px',
                    padding: '12px',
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

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Batal
                </button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? (
                    <div className="loading-spinner" style={{ width: '16px', height: '16px' }} />
                  ) : (
                    <Save size={15} />
                  )}
                  {editId ? 'Simpan Perubahan' : 'Tambah Kriteria'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div
            className="modal-box"
            style={{ maxWidth: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: 'rgba(248,113,113,0.12)',
                  border: '1px solid rgba(248,113,113,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <Trash2 size={22} color="var(--cost-color)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>
                Hapus Kriteria?
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Tindakan ini akan menghapus kriteria beserta semua penilaian terkait. Tidak dapat dibatalkan.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>
                  Batal
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>
                  <Trash2 size={14} />
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
