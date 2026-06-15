'use client';

import { useEffect, useState } from 'react';

export function MainWrapper({ children }: { children: React.ReactNode }) {
  const [marginLeft, setMarginLeft] = useState('260px');

  useEffect(() => {
    // Listen for sidebar state changes via custom events
    const handler = (e: CustomEvent) => {
      setMarginLeft(e.detail.marginLeft);
    };
    window.addEventListener('sidebar-resize' as any, handler);
    return () => window.removeEventListener('sidebar-resize' as any, handler);
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth < 1024) setMarginLeft('0px');
      else setMarginLeft('260px');
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <main className="app-main" style={{ marginLeft }}>
      <div className="app-content">
        {children}
      </div>
    </main>
  );
}
