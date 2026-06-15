'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ListChecks,
  Layers,
  ClipboardList,
  Calculator,
  Leaf,
  ChevronRight,
  ChevronLeft,
  Sprout,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  {
    section: 'Utama',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    section: 'Manajemen Data',
    items: [
      { href: '/kriteria', label: 'Kriteria', icon: ListChecks },
      { href: '/alternatif', label: 'Alternatif', icon: Layers },
      { href: '/penilaian', label: 'Penilaian', icon: ClipboardList },
    ],
  },
  {
    section: 'Analisis DSS',
    items: [
      { href: '/perhitungan', label: 'Perhitungan SAW', icon: Calculator },
    ],
  },
];

function emitSidebarResize(marginLeft: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('sidebar-resize', { detail: { marginLeft } })
    );
  }
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(false);
        emitSidebarResize('0px');
      }
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Emit margin changes whenever collapsed or mobile changes
  useEffect(() => {
    if (isMobile) {
      emitSidebarResize('0px');
    } else {
      emitSidebarResize(collapsed ? '72px' : '260px');
    }
  }, [collapsed, isMobile]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const sidebarWidth = collapsed && !isMobile ? '72px' : '260px';

  const toggleCollapse = () => setCollapsed((c) => !c);
  const toggleMobile = () => setMobileOpen((o) => !o);

  return (
    <>
      {/* ── Mobile Hamburger Toggle ── */}
      <button
        className="mobile-toggle-btn"
        onClick={toggleMobile}
        aria-label="Toggle menu"
        aria-expanded={mobileOpen}
      >
        <span className={`hamburger ${mobileOpen ? 'open' : ''}`}>
          <span />
          <span />
          <span />
        </span>
      </button>

      {/* ── Mobile Backdrop ── */}
      {mobileOpen && isMobile && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={[
          'app-sidebar',
          isMobile && !mobileOpen ? 'sidebar-hidden' : '',
          collapsed && !isMobile ? 'sidebar-collapsed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ width: sidebarWidth }}
      >
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Sprout size={18} color="#fff" />
          </div>

          {!collapsed && (
            <div className="brand-text">
              <span className="brand-name">HarvestCool</span>
              <span className="brand-sub">DSS · Metode SAW</span>
            </div>
          )}

          {/* Desktop Collapse Button */}
          {!isMobile && (
            <button
              className="collapse-btn"
              onClick={toggleCollapse}
              aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed
                ? <ChevronRight size={14} />
                : <ChevronLeft size={14} />
              }
            </button>
          )}
        </div>

        {/* Decorative divider */}
        <div className="sidebar-divider" />

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.section} className="nav-section">
              {!collapsed && (
                <p className="nav-section-label">{section.section}</p>
              )}

              {section.items.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      'nav-item',
                      isActive ? 'active' : '',
                      collapsed ? 'nav-item-collapsed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    title={collapsed ? item.label : undefined}
                  >
                    {isActive && <span className="nav-active-bar" />}

                    <span className={`nav-icon-wrap ${isActive ? 'active' : ''}`}>
                      <Icon size={17} />
                    </span>

                    {!collapsed && (
                      <>
                        <span className="nav-label">{item.label}</span>
                        {isActive && (
                          <ChevronRight size={12} className="nav-chevron" />
                        )}
                      </>
                    )}
                  </Link>
                );
              })}

              {!collapsed && <div className="nav-section-gap" />}
            </div>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed ? (
          <div className="sidebar-footer">
            <div className="sidebar-footer-card">
              <div className="footer-dot" />
              <div>
                <div className="footer-title">
                  <Leaf size={11} />
                  Energi Terbarukan
                </div>
                <div className="footer-desc">
                  Sistem Pendukung Keputusan<br />
                  Pasca Panen · v1.0
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="sidebar-footer-collapsed">
            <Leaf size={14} color="var(--accent-bright)" style={{ opacity: 0.5 }} />
          </div>
        )}
      </aside>
    </>
  );
}
