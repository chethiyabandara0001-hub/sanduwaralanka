import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { refreshScrollTriggers } from '../services/gsap-motion';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';

export const MainLayout: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.setTimeout(() => refreshScrollTriggers(), 300);
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => refreshScrollTriggers());
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2419]">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <FloatingWhatsApp />
    </div>
  );
};
