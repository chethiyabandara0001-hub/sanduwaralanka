import React from 'react';
import { MatIcon } from './MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';

export const LocationMapSection: React.FC = () => {
  return (
    <div className="rounded-3xl overflow-hidden border border-[#10281E]/12 bg-white warm-card-shadow">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Address & Regional Highlights */}
        <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between bg-[#F9F6F0]/70 border-b lg:border-b-0 lg:border-r border-[#10281E]/10">
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10281E]/8 text-[#10281E] text-xs font-semibold uppercase tracking-[0.15em]">
                <MatIcon className="!w-3.5 !h-3.5 !text-[14px] text-[#8C5828]">
                  place
                </MatIcon>
                Sri Lanka’s Coconut Triangle
              </span>
              <h3 className="mt-3 text-2xl font-display font-semibold text-[#10281E]">
                Dambadeniya, Kurunegala
              </h3>
              <p className="mt-2 text-sm text-[#485E50] leading-relaxed">
                Positioned directly within the North Western coconut plantation belt for
                reliable access to fresh coconut husks, open-yard sun curing, and highway
                transport links.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#10281E]/10 text-sm">
              <div className="flex items-start gap-3">
                <MatIcon className="!w-5 !h-5 !text-[19px] text-[#8C5828] mt-0.5 shrink-0">
                  business
                </MatIcon>
                <div>
                  <p className="font-semibold text-[#10281E]">
                    {BUSINESS_INFO.companyName}
                  </p>
                  <p className="text-[#485E50]">{BUSINESS_INFO.addressLine1}</p>
                  <p className="text-[#485E50]">
                    {BUSINESS_INFO.district}, {BUSINESS_INFO.country}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MatIcon className="!w-5 !h-5 !text-[19px] text-[#8C5828] mt-0.5 shrink-0">
                  call
                </MatIcon>
                <div className="space-y-1">
                  {BUSINESS_INFO.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={`tel:${phone.raw}`}
                      className="block font-medium text-[#10281E] hover:text-[#8C5828] transition-colors"
                    >
                      {phone.display}{' '}
                      <span className="text-xs text-[#485E50] font-normal">
                        ({phone.label})
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MatIcon className="!w-5 !h-5 !text-[19px] text-[#8C5828] shrink-0">
                  mail
                </MatIcon>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="font-medium text-[#10281E] hover:text-[#8C5828] transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#10281E]/10 flex flex-wrap items-center gap-3">
            <a
              href={BUSINESS_INFO.googleMapsDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10281E] text-[#F9F6F0] text-xs font-semibold hover:bg-[#193B2D] transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px]">directions</MatIcon>
              <span>Open in Google Maps</span>
            </a>

            <a
              href={`https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#10281E]/20 text-[#10281E] text-xs font-semibold hover:bg-[#10281E]/5 transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A]">chat</MatIcon>
              <span>Coordinate Yard Visit</span>
            </a>
          </div>
        </div>

        {/* Right Interactive Map Embed */}
        <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] bg-[#EFE8DC]">
          <iframe
            title="Sanduwara Lanka (PVT) LTD Location Map - Dambadeniya, Kurunegala, Sri Lanka"
            src={BUSINESS_INFO.googleMapsEmbedUrl}
            className="w-full h-full min-h-[340px] sm:min-h-[420px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
};
