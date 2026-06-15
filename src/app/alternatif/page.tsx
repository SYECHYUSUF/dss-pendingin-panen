'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Layers,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  Save,
  Sun,
  Zap,
  TrendingUp,
  Thermometer,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Alternatif, AlternatifFormData } from '@/types';

const ICON_MAP: Record<string, React.ElementType> = {
  A1: Sun,
  A2: Zap,
  A3: TrendingUp,
  A4: Thermometer,
};

const EMPTY_FORM: AlternatifFormData = { kode: '', nama: '', deskripsi: '' };

export default function AlternatifPage() {
  const supabase = createClient();
  const [alternatif, setAlternatif] = useState<Alternatif[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<AlternatifFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('alternatif').select('*').order('kode');
    setAlternatif(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowModal(true);
  };

  const openEdit = (a: Alternatif) => {
    setEditId(a.id);
    setForm({ kode: a.kode, nama: a.nama, deskripsi: a.deskripsi ?? '' });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.kode || !form.nama) {
      setError('Kode dan nama wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      kode: form.kode.toUpperCase(),
      nama: form.nama,
      deskripsi: form.deskripsi || null,
    };
    if (editId) {
      const { error: err } = await supabase.from('alternatif').update(payload).eq('id', editId);
      if (err) { setError(err.message); setSaving(false); return; }
    } else {
      const { error: err } = await supabase.from('alternatif').insert(payload);
      if (err) { setError(err.message); setSaving(false); return; }
    }
    setSaving(false);
    setShowModal(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('alternatif').delete().eq('id', id);
    setDeleteId(null);
    fetchData();
  };

  return (
    <div>
      <div className="page-header animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div className="section-icon">
                <Layers size={18} />
              </div>
              <h1 className="page-title">Manajemen Alternatif</h1>
            </div>
            <p className="page-subtitle">
              Kelola daftar teknologi pendingin berbasis energi terbarukan yang akan dievaluasi.
            </p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            Tambah Alternatif
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
          <div className="loading-spinner" />
        </div>
      ) : alternatif.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Layers size={48} />
            <p>Belum ada alternatif. Tambah alternatif pertama.</p>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
          }}
          className="animate-fade-in-up animate-delay-100"
        >
          {alternatif.map((a) => {
            const Icon = ICON_MAP[a.kode] ?? Layers;
            return (
              <div key={a.id} className="stat-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '14px',
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border-accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={22} color="var(--accent-bright)" />
                  </div>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      fontWeight: '700',
                      color: 'var(--accent-bright)',
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border-accent)',
                      padding: '4px 10px',
                      borderRadius: '8px',
                    }}
                  >
                    {a.kode}
                  </span>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '8px', lineHeight: '1.3' }}>
                  {a.nama}
                </h3>
                {a.deskripsi && (
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px' }}>
                    {a.deskripsi}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEdit(a)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeleteId(a.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '17px', fontWeight: '700' }}>
                {editId ? 'Edit Alternatif' : 'Tambah Alternatif'}
              </h2>
              <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }} onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Kode Alternatif *</label>
                <input
                  className="form-input"
                  placeholder="A1"
                  value={form.kode}
                  onChange={(e) => setForm({ ...form, kode: e.target.value })}
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nama Teknologi *</label>
                <input
                  className="form-input"
                  placeholder="contoh: Cold Storage Tenaga Surya"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea
                  className="form-input"
                  placeholder="Deskripsi singkat teknologi..."
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>
              {error && (
                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '10px', padding: '12px', fontSize: '13px', color: 'var(--cost-color)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <div className="loading-spinner" style={{ width: '16px', height: '16px' }} /> : <Save size={15} />}
                  {editId ? 'Simpan Perubahan' : 'Tambah'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-box" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Trash2 size={22} color="var(--cost-color)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Hapus Alternatif?</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Semua data penilaian terkait alternatif ini juga akan terhapus.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Batal</button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>
                  <Trash2 size={14} /> Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
