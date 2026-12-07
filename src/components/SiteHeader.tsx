import React, { useState } from 'react';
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

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-8">
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#225D2B] rounded-lg shrink-0"
          aria-label="Sanduwara Lanka Home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-7 lg:gap-8"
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

        {/* Right Primary CTA */}
        <div className="hidden md:flex items-center shrink-0">
          <Link
            to="/contact"
            className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <span>Get a Quote</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center p-2.5 rounded-lg text-[#142419] hover:bg-[#F2F5EE] focus:outline-none"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
              strokeWidth="2"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 px-4 pt-2 pb-5 space-y-1.5">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-[#F2F5EE] text-[#225D2B] font-semibold'
                    : 'text-[#526157] hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 transition-colors"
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
        className="h-[2.5px] w-full bg-[#225D2B] origin-left scale-x-0 pointer-events-none"
        aria-hidden="true"
      />
    </header>
  );
};
