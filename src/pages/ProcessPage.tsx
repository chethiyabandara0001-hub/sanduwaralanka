import React from 'react';
import { PROCESS_STEPS, SITE_IMAGES } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useSeo } from '../hooks/useSeo';
import { OrganicPhoto } from '../components/OrganicPhoto';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import { SiteVideosSection } from '../components/SiteVideosSection';

export const ProcessPage: React.FC = () => {
  useSeo({
    title: 'Our Process | Sanduwara Lanka Coconut Raw Materials',
    description:
      'From coconut plantation collection to sorting, preparation, and supply — explore how Sanduwara Lanka delivers quality coconut raw materials.',
    canonicalPath: '/process',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const { getSectionSlotImage } = useFirebase();

  const stepImages = [
    getSectionSlotImage('process_stage_1', SITE_IMAGES.heroHusks),
    getSectionSlotImage('process_stage_2', SITE_IMAGES.preparationYard),
    getSectionSlotImage('process_stage_3', SITE_IMAGES.supplyBales),
  ];

  return (
    <div ref={pageRef} className="bg-white text-[#142419]">
      {/* Page Hero */}
      <section className="bg-[#0F2114] text-white pt-24 pb-12 lg:bg-[#F9FAF6] lg:text-[#142419] lg:pt-14 lg:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div
            data-gsap="hero-badge"
            className="inline-flex items-center justify-center gap-2.5 text-xs font-semibold text-[#9AE6A0] lg:text-[#225D2B] mb-3"
          >
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
            <span>Our Process</span>
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
          </div>

          <h1
            data-gsap="hero-title"
            className="font-display text-3xl sm:text-5xl font-semibold text-white lg:text-[#142419] leading-[1.12] tracking-tight"
          >
            Crafted Process,{' '}
            <em className="italic text-[#88E290] lg:text-[#225D2B] font-medium">Dependable</em>{' '}
            Supply
          </h1>

          <p
            data-gsap="hero-subtitle"
            className="mt-4 text-xs sm:text-sm text-white/85 lg:text-[#526157] max-w-xl mx-auto leading-relaxed"
          >
            Every batch of coconut husks and coconut husk chips follows a clear,
            practical workflow from plantation sourcing to commercial dispatch.
          </p>
        </div>
      </section>

      <SiteVideosSection compact />

      {/* Process Steps Detail */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-20">
          {PROCESS_STEPS.map((step, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={step.step}
                data-gsap="split-row"
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <div
                  data-gsap-col={isEven ? 'left' : 'right'}
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <OrganicPhoto
                    src={stepImages[idx]}
                    alt={step.title}
                    aspectClass="aspect-[4/3]"
                  />
                </div>

                <div
                  data-gsap-col={isEven ? 'right' : 'left'}
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <span className="text-4xl font-display font-semibold text-[#C4D4BC] block mb-2">
                    {step.step}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] tracking-tight">
                    {step.title}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm text-[#526157] leading-relaxed">
                    {step.description}
                  </p>
                  <p className="mt-3 text-xs sm:text-sm text-[#526157] leading-relaxed">
                    {step.detail}
                  </p>
                  <ul className="mt-5 space-y-2 pt-4 border-t border-slate-100">
                    {step.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 text-xs font-medium text-[#142419]"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#225D2B] text-white flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ContactCtaBanner />
    </div>
  );
};
