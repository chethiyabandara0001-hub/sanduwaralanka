import React from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from './MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';

interface ContactCtaBannerProps {
  heading?: string;
  subheading?: string;
}

export const ContactCtaBanner: React.FC<ContactCtaBannerProps> = ({
  heading = 'Looking for a Dependable Coconut Husk & Coir Raw Material Partner?',
  subheading = 'Speak directly with our team in Dambadeniya, Kurunegala for bulk supply specifications, current stock availability, and custom trade quotations.',
}) => {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div
          data-gsap="reveal"
          className="relative overflow-hidden rounded-3xl dark-canopy-gradient text-[#F9F6F0] p-8 sm:p-12 lg:p-16 border border-white/10 shadow-lg"
        >
          {/* Subtle decorative ring */}
          <div
            className="pointer-events-none absolute -right-20 -bottom-24 w-96 h-96 rounded-full border border-[#D49A45]/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-8 -bottom-12 w-72 h-72 rounded-full border border-[#D49A45]/20"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs uppercase tracking-[0.16em] text-[#D49A45] font-semibold">
                <MatIcon className="!w-4 !h-4 !text-[15px]">handshake</MatIcon>
                <span>Direct Plantation &amp; Trade Supply</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-semibold text-white leading-tight">
                {heading}
              </h2>

              <p className="text-sm sm:text-base text-[#EFE8DC]/85 leading-relaxed max-w-2xl">
                {subheading}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#EFE8DC]/80">
                <span className="inline-flex items-center gap-1.5">
                  <MatIcon className="!w-4 !h-4 !text-[16px] text-[#D49A45]">
                    location_on
                  </MatIcon>
                  {BUSINESS_INFO.fullAddress}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MatIcon className="!w-4 !h-4 !text-[16px] text-[#D49A45]">mail</MatIcon>
                  {BUSINESS_INFO.email}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center justify-end gap-3.5">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#D49A45] hover:bg-[#DFAA5B] text-[#0D2118] font-semibold text-sm transition-colors shadow-sm"
              >
                <MatIcon className="!w-4 !h-4 !text-[18px]">request_quote</MatIcon>
                <span>Request a Quotation</span>
              </Link>

              <a
                href={`https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm transition-colors"
              >
                <MatIcon className="!w-4 !h-4 !text-[18px] text-[#68D391]">chat</MatIcon>
                <span>WhatsApp: {BUSINESS_INFO.phones[0].display}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
