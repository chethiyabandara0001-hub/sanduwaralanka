import React from 'react';
import { Link } from 'react-router';
import { BUSINESS_INFO } from '../lib/catalog';
import { useSeo } from '../hooks/useSeo';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const isPrivacy = mode === 'privacy';
  useSeo({
    title: isPrivacy
      ? 'Privacy Policy | Sanduwara Lanka'
      : 'Terms of Service | Sanduwara Lanka',
    canonicalPath: isPrivacy ? '/privacy-policy' : '/terms-of-service',
  });

  return (
    <div className="bg-white text-[#142419] pb-16">
      <div className="bg-[#0F2114] text-white pt-24 pb-10 lg:bg-transparent lg:text-[#142419] lg:pt-16 lg:pb-0 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl bg-white/10 lg:bg-[#F2F5EE] border border-white/15 lg:border-[#225D2B]/10 p-7 sm:p-10 space-y-3">
            <span className="text-xs font-semibold text-[#9AE6A0] lg:text-[#225D2B]">
              {BUSINESS_INFO.companyName}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white lg:text-[#142419]">
              {isPrivacy
                ? 'Privacy Policy'
                : 'Terms of Service & Trade Inquiry Terms'}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 lg:text-[#526157]">
              Effective for business inquiries and website visitors ·{' '}
              {BUSINESS_INFO.fullAddress}.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        <div className="rounded-3xl bg-white border border-slate-200/80 p-7 sm:p-10 soft-card-shadow space-y-6 text-xs sm:text-sm text-[#526157] leading-relaxed">
          {isPrivacy ? (
            <>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  1. Information We Collect
                </h2>
                <p>
                  When you submit a product or quotation inquiry to{' '}
                  {BUSINESS_INFO.companyName}, we collect the contact and
                  business details you provide, including your name, company
                  name, country or region, email address, telephone/WhatsApp
                  number, and material specifications.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  2. How We Use Your Inquiry Data
                </h2>
                <p>
                  We use your information solely to prepare trade quotations,
                  communicate stock availability, coordinate yard collection or
                  transport dispatch, and maintain accurate B2B inquiry records.
                  We do not sell or rent your contact details to third parties.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  3. Contacting Us Regarding Your Data
                </h2>
                <p>
                  If you wish to update or remove an inquiry record, please
                  contact us at{' '}
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="text-[#225D2B] font-semibold underline"
                  >
                    {BUSINESS_INFO.email}
                  </a>{' '}
                  or call {BUSINESS_INFO.phones[0].display}.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  1. Product Specifications &amp; Natural Agricultural Variations
                </h2>
                <p>
                  Coconut husks and coconut husk chips are natural plantation
                  commodities. Moisture levels, natural colour, and density are
                  subject to seasonal harvest conditions and agreed grading
                  parameters confirmed at the time of quotation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  2. Quotations, Packing &amp; Dispatch
                </h2>
                <p>
                  All website inquiries represent requests for quotation. Final
                  pricing, minimum order quantities (MOQ), baling or bagging
                  formats, and loading schedules are confirmed directly in
                  writing by {BUSINESS_INFO.companyName}.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#142419]">
                  3. Direct Trade Communication
                </h2>
                <p>
                  Official trade correspondence is conducted through our
                  Kurunegala office at {BUSINESS_INFO.fullAddress}, telephone{' '}
                  {BUSINESS_INFO.phones[0].display}, and email{' '}
                  {BUSINESS_INFO.email}.
                </p>
              </section>
            </>
          )}

          <div className="pt-4 border-t border-slate-100">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#225D2B] hover:text-[#194720]"
            >
              <span aria-hidden="true">←</span>
              <span>Return to Contact &amp; Quotation Desk</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
