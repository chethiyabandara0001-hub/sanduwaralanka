import React from 'react';
import { Link, NavLink } from 'react-router';
import { BrandMark } from './BrandMark';
import { CONTACT_INFO } from '../lib/catalog';

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'About Us', to: '/about' },
  { label: 'Our Process', to: '/process' },
  { label: 'Contact', to: '/contact' },
];

const MATERIAL_LINKS = [
  { label: 'Coconut Husks', to: '/products#coconut-husks' },
  { label: 'Coconut Husk Chips', to: '/products#coconut-husk-chips' },
  { label: 'Client Inquiries', to: '/inquiries' },
  { label: 'Admin Portal', to: '/admin' },
];

export const SiteFooter: React.FC = () => {
  return (
    <footer className="bg-[#0F2114] text-[#CBD5CE] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Main 4-Column Botanical Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#88B87E] rounded-xl"
            >
              <BrandMark light showSubtitle size="lg" />
            </Link>

            <p className="text-sm text-[#B4C4B8] leading-relaxed max-w-sm">
              Collecting and preparing natural coconut husks and cut coconut
              husk chips from Sri Lanka&apos;s Coconut Triangle for commercial
              buyers worldwide.
            </p>

            <div className="pt-1 space-y-1 text-xs text-[#8FA495]">
              <p className="font-medium text-[#D7E3DA]">
                {CONTACT_INFO.location}
              </p>
              <p>{CONTACT_INFO.businessHours}</p>
            </div>
          </div>

          {/* Explore Column */}
          <div className="lg:col-span-2 lg:pl-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#88B87E] mb-4">
              Explore
            </h3>
            <nav aria-label="Footer Navigation" className="space-y-2.5">
              {EXPLORE_LINKS.map((item) => (
                <div key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `text-sm transition-colors inline-block ${
                        isActive
                          ? 'text-white font-semibold'
                          : 'text-[#B4C4B8] hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </div>
              ))}
            </nav>
          </div>

          {/* Materials & Portal Column */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#88B87E] mb-4">
              Materials &amp; Access
            </h3>
            <ul className="space-y-2.5">
              {MATERIAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-[#B4C4B8] hover:text-white transition-colors inline-block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#88B87E] mb-4">
              Direct Contact
            </h3>

            <div className="space-y-2.5 text-sm">
              <a
                href={CONTACT_INFO.phoneHref}
                className="flex items-center gap-2.5 text-[#E4ECE6] hover:text-[#88B87E] transition-colors font-medium"
              >
                <svg
                  className="w-4 h-4 text-[#88B87E] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{CONTACT_INFO.phoneDisplay}</span>
              </a>

              <a
                href={CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#E4ECE6] hover:text-[#88B87E] transition-colors font-medium"
              >
                <svg
                  className="w-4 h-4 text-[#88B87E] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>WhatsApp: {CONTACT_INFO.whatsappDisplay}</span>
              </a>

              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="flex items-center gap-2.5 text-[#E4ECE6] hover:text-[#88B87E] transition-colors font-medium break-all"
              >
                <svg
                  className="w-4 h-4 text-[#88B87E] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>{CONTACT_INFO.email}</span>
              </a>

              <div className="flex items-start gap-2.5 text-[#E4ECE6] pt-0.5">
                <svg
                  className="w-4 h-4 text-[#88B87E] shrink-0 mt-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span className="text-xs leading-relaxed text-[#D7E3DA]">
                  {CONTACT_INFO.location}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#225D2B] hover:bg-[#2C7437] text-white text-xs font-semibold px-5 py-3 transition-colors whitespace-nowrap"
              >
                <span>Chat on WhatsApp</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8FA495]">
          <p>© 2026 Sanduwara Lanka (Pvt) Ltd. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <Link
              to="/privacy-policy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <Link
              to="/terms-of-service"
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
