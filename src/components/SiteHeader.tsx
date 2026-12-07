import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Products', to: '/products', end: false },
  { label: 'About Us', to: '/about', end: false },
  { label: 'Our Process', to: '/process', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

export const SiteHeader: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 lg:sticky lg:bg-white/95 lg:backdrop-blur-md ${
        mobileOpen
          ? 'bg-[#0D1F12]/95 backdrop-blur-xl'
          : scrolled
            ? 'bg-[#0D1F12]/80 backdrop-blur-md'
            : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-[76px] flex items-center justify-between gap-8">
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#88E290] lg:focus-visible:ring-[#225D2B] rounded-lg shrink-0"
          aria-label="Sanduwara Lanka Home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark size="md" mobileLight />
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden lg:flex items-center gap-7 xl:gap-8"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-2 text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#225D2B] font-semibold after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#225D2B] after:rounded-full'
                    : 'text-[#526157] hover:text-[#142419] font-medium'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Primary CTA (Desktop) */}
        <div className="hidden lg:flex items-center shrink-0">
          <Link
            to="/contact"
            className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <span>Get a Quote</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Mobile Menu Button (White text/icon on transparent mobile header) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 rounded-full text-white bg-white/12 hover:bg-white/20 backdrop-blur-xs border border-white/25 focus:outline-none transition-colors"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Full-Width Frosted Botanical Drawer (White Text) */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0D1F12]/95 backdrop-blur-xl border-t border-white/10 px-4 pt-3 pb-6 space-y-1.5 text-white shadow-2xl">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/15 text-[#9AE6A0] font-semibold'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="text-xs text-white/50">
                →
              </span>
            </NavLink>
          ))}
          <div className="pt-3">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full bg-[#225D2B] hover:bg-[#2C7437] text-white text-xs font-semibold px-5 py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-md border border-white/15"
            >
              <span>Get a Quote</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      )}

      {/* GSAP Scroll Progress Bar */}
      <div
        data-gsap="scroll-progress"
        className="h-[2.5px] w-full bg-[#88E290] lg:bg-[#225D2B] origin-left scale-x-0 pointer-events-none"
        aria-hidden="true"
      />
    </header>
  );
};
