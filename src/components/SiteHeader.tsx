import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { MatIcon } from './MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';

const NAV_LINKS = [
  { label: 'Home', path: '/', exact: true },
  { label: 'Products & Materials', path: '/products', exact: false },
  { label: 'About Us', path: '/about', exact: false },
  { label: 'Sourcing & Process', path: '/process', exact: false },
  { label: 'Contact', path: '/contact', exact: false },
] as const;

export const SiteHeader: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const isHomeRoute = location.pathname === '/' || location.pathname === '';
  const useLightHeader = !isHomeRoute || isScrolled || mobileMenuOpen;

  const handleWindowScroll = useCallback(() => {
    if (typeof window === 'undefined') return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    setIsScrolled(scrollTop > 28);

    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setScrollProgress(pct);
    } else {
      setScrollProgress(0);
    }
  }, []);

  useEffect(() => {
    handleWindowScroll();
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
    };
  }, [handleWindowScroll]);

  useEffect(() => {
    setMobileMenuOpen(false);
    handleWindowScroll();
  }, [location.pathname, location.search, location.hash, handleWindowScroll]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        useLightHeader
          ? 'bg-[#F9F6F0]/95 backdrop-blur-md border-b border-[#10281E]/10 shadow-sm'
          : 'bg-gradient-to-b from-[#08150F]/80 via-[#08150F]/45 to-transparent border-b border-white/10'
      }`}
    >
      {/* Top Scroll Progress Line */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full bg-[#D49A45] transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between transition-all duration-300 ${
            isScrolled ? 'h-16 sm:h-18' : 'h-20 sm:h-22'
          }`}
        >
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10281E] rounded-xl"
            aria-label="Sanduwara Lanka (PVT) LTD Home"
          >
            <BrandMark
              theme={useLightHeader ? 'light' : 'dark'}
              compact={isScrolled}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) => {
                  const baseClasses = useLightHeader
                    ? 'px-4 py-2 rounded-xl text-sm font-medium text-[#1C2A21]/85 hover:text-[#10281E] hover:bg-[#10281E]/5 transition-all'
                    : 'px-4 py-2 rounded-xl text-sm font-medium text-[#F9F6F0]/90 hover:text-white hover:bg-white/10 transition-all';
                  const activeClasses = isActive
                    ? useLightHeader
                      ? 'bg-[#10281E]/10 text-[#10281E] font-semibold'
                      : 'bg-white/15 text-white font-semibold'
                    : '';
                  return `${baseClasses} ${activeClasses}`;
                }}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={`https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                useLightHeader
                  ? 'border border-[#10281E]/20 text-[#10281E] hover:bg-[#10281E]/5'
                  : 'border border-white/25 text-[#F9F6F0] hover:bg-white/10 backdrop-blur-sm'
              }`}
            >
              <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A]">chat</MatIcon>
              <span>WhatsApp</span>
            </a>
            <Link
              to="/contact"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                useLightHeader
                  ? 'bg-[#10281E] text-[#F9F6F0] hover:bg-[#193B2D]'
                  : 'bg-[#D49A45] text-[#0D2118] hover:bg-[#DFAA5B]'
              }`}
            >
              <MatIcon className="!w-4 !h-4 !text-[16px]">request_quote</MatIcon>
              <span>Request Quotation</span>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`lg:hidden inline-flex items-center justify-center p-2.5 rounded-xl border transition-colors ${
              useLightHeader
                ? 'border-[#10281E]/15 text-[#10281E] hover:bg-[#10281E]/5'
                : 'border-white/25 text-[#F9F6F0] hover:bg-white/10'
            }`}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <MatIcon>{mobileMenuOpen ? 'close' : 'menu'}</MatIcon>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#10281E]/10 bg-[#F9F6F0] px-4 pt-3 pb-6 shadow-xl">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium text-[#1C2A21] hover:bg-[#10281E]/5 transition-colors ${
                    isActive ? 'bg-[#10281E]/8 text-[#10281E] font-semibold' : ''
                  }`
                }
              >
                <span>{item.label}</span>
                <MatIcon className="!w-4 !h-4 !text-[16px] opacity-50">
                  arrow_forward_ios
                </MatIcon>
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#10281E]/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#10281E] text-[#F9F6F0] text-sm font-semibold"
            >
              <MatIcon className="!w-4 !h-4 !text-[18px]">request_quote</MatIcon>
              <span>Request Quotation</span>
            </Link>
            <a
              href={`https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#10281E]/20 text-[#10281E] text-sm font-semibold"
            >
              <MatIcon className="!w-4 !h-4 !text-[18px] text-[#1E8E5A]">chat</MatIcon>
              <span>WhatsApp Direct</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
