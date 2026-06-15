import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ListChecks,
  Layers,
  ClipboardList,
  Calculator,
  TrendingUp,
  Leaf,
  ArrowRight,
  Zap,
  Thermometer,
  Sun,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dashboard',
};

const features = [
  {
    href: '/kriteria',
    icon: ListChecks,
    title: 'Manajemen Kriteria',
    desc: 'Definisikan kriteria penilaian, tipe (Cost/Benefit), dan bobot untuk setiap faktor.',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  {
    href: '/alternatif',
    icon: Layers,
    title: 'Manajemen Alternatif',
    desc: 'Daftarkan teknologi pendingin berbasis energi terbarukan sebagai pilihan.',
    color: '#6366f1',
    bg: 'rgba(99, 102, 241, 0.08)',
    borderColor: 'rgba(99, 102, 241, 0.15)',
  },
  {
    href: '/penilaian',
    icon: ClipboardList,
    title: 'Input Penilaian',
    desc: 'Isi matriks keputusan dengan nilai setiap alternatif pada masing-masing kriteria.',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.08)',
    borderColor: 'rgba(245, 158, 11, 0.15)',
  },
  {
    href: '/perhitungan',
    icon: Calculator,
    title: 'Perhitungan SAW',
    desc: 'Lihat matriks normalisasi, nilai preferensi, dan perankingan akhir secara transparan.',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.08)',
    borderColor: 'rgba(52, 211, 153, 0.3)',
    highlight: true,
  },
];

const stats = [
  { icon: Layers, label: 'Alternatif', value: '4', sub: 'Teknologi Pendingin', color: '#6366f1' },
  { icon: ListChecks, label: 'Kriteria', value: '5', sub: 'Parameter Penilaian', color: '#10b981' },
  { icon: TrendingUp, label: 'Total Bobot', value: '100%', sub: 'Sudah Tervalidasi', color: '#f59e0b' },
  { icon: Calculator, label: 'Metode', value: 'SAW', sub: 'Simple Additive Weighting', color: '#34d399' },
];

const alternatifList = [
  { kode: 'A1', nama: 'Cold Storage Tenaga Surya', icon: Sun },
  { kode: 'A2', nama: 'Pendingin Evaporatif Hemat Energi', icon: Zap },
  { kode: 'A3', nama: 'Sistem Pendingin Hybrid Surya-Listrik', icon: TrendingUp },
  { kode: 'A4', nama: 'Pendingin Berbasis Baterai Energi Terbarukan', icon: Thermometer },
];

export default function DashboardPage() {
  return (
    <div>
      {/* Page Header */}
      <div className="page-header animate-fade-in-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--accent-primary), #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
            }}
          >
            <Leaf size={26} color="#fff" />
          </div>
          <div>
            <h1 className="page-title">DSS Pemilihan Sistem Pendingin</h1>
            <p className="page-subtitle">
              Hasil Panen Berbasis Energi Terbarukan — Metode Simple Additive Weighting (SAW)
            </p>
          </div>
        </div>

        {/* Intro banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(6, 95, 70, 0.12))',
            border: '1px solid var(--border-accent)',
            borderRadius: '16px',
            padding: '20px 24px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'var(--accent-glow)',
              border: '1px solid var(--border-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={18} color="var(--accent-bright)" />
          </div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>
              Tentang Sistem
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              Aplikasi ini membantu petani, koperasi, dan pemangku kepentingan agrikultur dalam memilih
              teknologi pendingin pasca panen yang paling optimal menggunakan metode SAW. Sistem
              mengevaluasi{' '}
              <strong style={{ color: 'var(--text-primary)' }}>5 kriteria</strong> pada{' '}
              <strong style={{ color: 'var(--text-primary)' }}>4 alternatif</strong> teknologi pendingin
              berbasis energi terbarukan.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px',
        }}
        className="animate-fade-in-up animate-delay-100"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <div style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: `${stat.color}15`,
                    border: `1px solid ${stat.color}25`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} color={stat.color} />
                </div>
              </div>
              <div
                style={{
                  fontSize: '32px',
                  fontWeight: '800',
                  color: stat.color,
                  lineHeight: '1',
                  marginBottom: '6px',
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)', marginBottom: '2px' }}>
                {stat.label}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Features Grid */}
      <h2
        style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}
        className="animate-fade-in-up animate-delay-100"
      >
        Navigasi Modul
      </h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '36px',
        }}
        className="animate-fade-in-up animate-delay-200"
      >
        {features.map((feat) => {
          const Icon = feat.icon;
          return (
            <Link
              key={feat.href}
              href={feat.href}
              style={{ textDecoration: 'none' }}
            >
              <div
                className="card"
                style={{
                  height: '100%',
                  cursor: 'pointer',
                  border: `1px solid ${feat.borderColor}`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {feat.highlight && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border-accent)',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '10px',
                      fontWeight: '700',
                      color: 'var(--accent-bright)',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Core
                  </div>
                )}
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    background: feat.bg,
                    border: `1px solid ${feat.color}25`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <Icon size={22} color={feat.color} />
                </div>
                <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                  {feat.title}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px' }}>
                  {feat.desc}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: feat.color,
                  }}
                >
                  Buka Modul
                  <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Alternatif List */}
      <div className="card animate-fade-in-up animate-delay-300">
        <div className="section-header">
          <div className="section-icon">
            <Layers size={18} />
          </div>
          <div>
            <h2 className="section-title">Alternatif Teknologi Pendingin</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Empat teknologi berbasis energi terbarukan yang dievaluasi
            </p>
          </div>
        </div>
        <div style={{ display: 'grid', gap: '12px' }}>
          {alternatifList.map((alt) => {
            const Icon = alt.icon;
            return (
              <div
                key={alt.kode}
                className="alt-list-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '12px',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'var(--accent-glow)',
                    border: '1px solid var(--border-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={16} color="var(--accent-bright)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {alt.nama}
                  </div>
                </div>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-default)',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'var(--accent-bright)',
                  }}
                >
                  {alt.kode}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
