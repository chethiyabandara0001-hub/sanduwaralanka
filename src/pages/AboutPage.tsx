import React, { useMemo } from 'react';
import { MatIcon } from '../components/MatIcon';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import {
  BUSINESS_INFO,
  SITE_IMAGES,
  SUSTAINABILITY_SEQUENCE,
} from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const COMPANY_PILLARS = [
  {
    title: 'Rooted in the Source Region',
    description:
      'Operating from Kospelawaththa, Ihala Kospela, Dambadeniya in the Kurunegala district puts us inside Sri Lanka’s primary coconut belt.',
    icon: 'place',
  },
  {
    title: 'Honest Material Grading',
    description:
      'We inspect raw husks, coir fibre, coco pith, and husk chips with practical care so buyers receive clean, consistent loads.',
    icon: 'verified',
  },
  {
    title: 'Zero-Waste Husk Utilization',
    description:
      'Every part of the matured coconut husk is turned into purposeful agricultural, horticultural, or industrial raw material.',
    icon: 'eco',
  },
  {
    title: 'Straightforward B2B Relationships',
    description:
      'We believe in clear communication on stock availability, drying schedules, and dispatch timelines for long-term trade trust.',
    icon: 'handshake',
  },
] as const;

export const AboutPage: React.FC = () => {
  useDocumentTitle('About Us | Sanduwara Lanka (PVT) LTD · Kurunegala, Sri Lanka');
  const pageRef = useGsapPage<HTMLElement>();
  const firebase = useFirebase();

  const aboutHeroCopy = useMemo(() => {
    const parts = firebase.getSectionSlotParts('about_hero_feature', [
      'About Sanduwara Lanka (PVT) LTD',
      'Grounded in Sri Lanka’s Coconut Triangle, Focused on Dependable Supply.',
      'Sanduwara Lanka (PVT) LTD is a coconut husk, coir, and agricultural raw-material supplier based in Dambadeniya, Kurunegala. We bridge the gap between regional plantation harvests and commercial buyers seeking consistent, well-prepared coconut by-products.',
      'Kospelawaththa,ihala kospela,Dambadeniya · Kurunegala District',
    ]);
    return {
      eyebrow: parts[0],
      headline: parts[1],
      lead: parts[2],
      caption: parts[3],
    };
  }, [firebase]);

  const sustainabilityCards = useMemo(() => {
    const slotIds = ['about_resource_1', 'about_resource_2', 'about_resource_3'];
    return SUSTAINABILITY_SEQUENCE.map((item, idx) => {
      const slotId = slotIds[idx] || 'about_resource_1';
      const parts = firebase.getSectionSlotParts(slotId, [item.title, item.detail]);
      return {
        ...item,
        slotId,
        title: parts[0],
        detail: parts[1],
        image: firebase.getSectionSlotImage(slotId, item.image),
        imageAlt: firebase.getSectionSlotAlt(slotId, item.title),
      };
    });
  }, [firebase]);

  return (
    <main ref={pageRef} className="pt-20 sm:pt-24">
      {/* HERO / COMPANY OVERVIEW */}
      <section className="py-16 sm:py-22 px-4 sm:px-6 lg:px-8 bg-[#10281E] text-[#F9F6F0] border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span
                data-gsap="hero-badge"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D49A45]/40 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]"
              >
                <MatIcon className="!w-4 !h-4 !text-[15px]">eco</MatIcon>
                <span>{aboutHeroCopy.eyebrow}</span>
              </span>

              <h1
                data-gsap="hero-title"
                className="text-3xl sm:text-5xl font-display font-semibold text-white leading-tight"
              >
                {aboutHeroCopy.headline}
              </h1>

              <p
                data-gsap="hero-subtitle"
                className="text-base sm:text-lg text-[#EFE8DC]/85 leading-relaxed"
              >
                {aboutHeroCopy.lead}
              </p>

              <p className="text-sm sm:text-base text-[#EFE8DC]/75 leading-relaxed">
                Whether supplying raw matured husks to fibre mills, sun-dried coir fibre
                to industrial manufacturers, or coco pith and husk chips to commercial
                nurseries, our priority remains the same: honest grading, clean yard
                preparation, and reliable dispatch coordination.
              </p>
            </div>

            <div data-gsap="hero-visual" className="lg:col-span-5">
              <div
                className={`relative rounded-3xl overflow-hidden border border-white/15 aspect-[4/3] shadow-xl bg-[#0D2118] transition-opacity duration-500 ${
                  firebase.siteImagesReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={firebase.getSectionSlotImage(
                    'about_hero_feature',
                    SITE_IMAGES.plantationBanner
                  )}
                  alt={firebase.getSectionSlotAlt(
                    'about_hero_feature',
                    'Coconut plantation in Kurunegala, Sri Lanka'
                  )}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091811]/85 via-transparent to-transparent" />
                <div className="absolute bottom-5 inset-x-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#D49A45] font-semibold">
                    Regional Operations
                  </p>
                  <p className="text-base font-display font-semibold text-white mt-0.5">
                    {aboutHeroCopy.caption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUES / 4 PILLARS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div data-gsap="section-header" className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
              <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
              Our Operating Principles
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E]">
              Built for Practical Trade &amp; Agricultural Integrity.
            </h2>
          </div>

          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {COMPANY_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                data-gsap-card
                className="rounded-2xl bg-white border border-[#10281E]/10 p-6 space-y-3 warm-card-shadow"
              >
                <div className="w-11 h-11 rounded-xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center">
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                    {pillar.icon}
                  </MatIcon>
                </div>
                <h3 className="text-lg font-display font-semibold text-[#10281E]">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SUSTAINABILITY & FULL HUSK UTILIZATION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#EFE8DC]/65 border-y border-[#10281E]/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div data-gsap="section-header" className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
              <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
              Natural Resource Utilization
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E]">
              Value in Every Layer of the Coconut Husk.
            </h2>
            <p className="text-sm sm:text-base text-[#485E50] leading-relaxed">
              Sri Lankan coconut palms produce one of nature’s most versatile renewable
              fibres and growing substrates. Our handling process turns raw plantation
              by-products into clean, graded inputs for global and domestic industries.
            </p>
          </div>

          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
          >
            {sustainabilityCards.map((item) => (
              <div
                key={item.step}
                data-gsap-card
                className="rounded-2xl bg-white border border-[#10281E]/10 overflow-hidden warm-card-shadow flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#10281E] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/70 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#10281E]/90 text-[#D49A45] text-xs font-bold">
                    {item.step}
                  </span>
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="text-xl font-display font-semibold text-[#10281E]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#485E50] leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFIED COMPANY PROFILE SUMMARY */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="reveal"
            className="rounded-3xl bg-white border border-[#10281E]/12 p-7 sm:p-10 warm-card-shadow grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                Company Registration &amp; Contact Summary
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                {BUSINESS_INFO.companyName}
              </h2>
              <p className="text-sm text-[#485E50] leading-relaxed">
                We welcome inquiries from local coir mills, export houses, horticultural
                nurseries, and international raw-material buyers.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                <span className="text-[#485E50] font-medium block">
                  Registered Address
                </span>
                <p className="font-semibold text-[#10281E]">
                  {BUSINESS_INFO.addressLine1}
                </p>
                <p className="text-[#1C2A21]">
                  {BUSINESS_INFO.district}, {BUSINESS_INFO.country}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                <span className="text-[#485E50] font-medium block">
                  Direct Trade Lines
                </span>
                <p className="font-semibold text-[#10281E]">
                  {BUSINESS_INFO.phones[0].display}
                </p>
                <p className="font-semibold text-[#10281E]">
                  {BUSINESS_INFO.phones[1].display}
                </p>
                <p className="text-[#8C5828] break-all">{BUSINESS_INFO.email}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactCtaBanner />
    </main>
  );
};
