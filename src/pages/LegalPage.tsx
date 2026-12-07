import React from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const isPrivacy = mode === 'privacy';
  useDocumentTitle(
    isPrivacy
      ? 'Privacy Policy | Sanduwara Lanka (PVT) LTD'
      : 'Terms of Service | Sanduwara Lanka (PVT) LTD'
  );

  return (
    <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="rounded-3xl bg-[#10281E] text-[#F9F6F0] p-8 sm:p-10 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D49A45]">
            {BUSINESS_INFO.companyName}
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-white">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service & Trade Inquiry Terms'}
          </h1>
          <p className="text-xs sm:text-sm text-[#EFE8DC]/80">
            Effective for business inquiries and website visitors · Dambadeniya,
            Kurunegala, Sri Lanka.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-[#10281E]/12 p-7 sm:p-10 warm-card-shadow space-y-6 text-sm text-[#485E50] leading-relaxed">
          {isPrivacy ? (
            <>
              <section className="space-y-2">
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  1. Information We Collect
                </h2>
                <p>
                  When you submit a product or quotation inquiry to{' '}
                  {BUSINESS_INFO.companyName}, we collect the contact and business details
                  you provide, including your name, company name, country or region, email
                  address, telephone/WhatsApp number, and material specifications.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  2. How We Use Your Inquiry Data
                </h2>
                <p>
                  We use your information solely to prepare trade quotations, communicate
                  stock availability, coordinate yard collection or transport dispatch, and
                  maintain accurate B2B inquiry records. We do not sell or rent your
                  contact details to third parties.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  3. Contacting Us Regarding Your Data
                </h2>
                <p>
                  If you wish to update or remove an inquiry record, please contact us at{' '}
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="text-[#10281E] font-semibold underline"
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
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  1. Product Specifications &amp; Natural Agricultural Variations
                </h2>
                <p>
                  Coconut husks, extracted coir fibre, coco pith, and coconut husk chips
                  are natural plantation commodities. Moisture levels, fibre colour, and
                  density are subject to seasonal harvest conditions and agreed grading
                  parameters confirmed at the time of quotation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  2. Quotations, Packing &amp; Dispatch
                </h2>
                <p>
                  All website inquiries represent requests for quotation. Final pricing,
                  minimum order quantities (MOQ), baling or bagging formats, and loading
                  schedules are confirmed directly in writing by{' '}
                  {BUSINESS_INFO.companyName}.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-display font-semibold text-[#10281E]">
                  3. Direct Trade Communication
                </h2>
                <p>
                  Official trade correspondence is conducted through our Kurunegala office
                  at {BUSINESS_INFO.fullAddress}, telephone{' '}
                  {BUSINESS_INFO.phones[0].display} / {BUSINESS_INFO.phones[1].display},
                  and email {BUSINESS_INFO.email}.
                </p>
              </section>
            </>
          )}

          <div className="pt-4 border-t border-[#10281E]/10">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#10281E] hover:text-[#8C5828]"
            >
              <MatIcon className="!w-4 !h-4 !text-[15px]">arrow_back</MatIcon>
              <span>Return to Contact &amp; Quotation Desk</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};
