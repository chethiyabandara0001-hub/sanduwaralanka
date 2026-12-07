import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  // Scroll to top or hash element on route change
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace(/^#/, '');
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return undefined;
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F6F0] text-[#1C2A21]">
      {mapsQuotaExceeded && (
        <div
          className="bg-amber-900 text-amber-50 px-4 py-2 text-xs text-center"
          role="status"
        >
          Map service quota temporarily reached. Direct address and Google Maps
          navigation links remain active below.
        </div>
      )}

      {!isAdminRoute && <SiteHeader />}

      <div className="flex-1">
        <Outlet />
      </div>

      {!isAdminRoute && (
        <>
          <SiteFooter />
          <FloatingWhatsApp />
        </>
      )}
    </div>
  );
};
