import React from 'react';
import {
  CONTACT_INFO,
  FEATURE_STRIP_ITEMS,
  RESOURCE_UTILIZATION_FLOW,
  SITE_IMAGES,
  WHY_METRICS,
} from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useSeo } from '../hooks/useSeo';
import { OrganicPhoto } from '../components/OrganicPhoto';
import { LineIcon } from '../components/LineIcon';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

export const AboutPage: React.FC = () => {
  useSeo({
    title: 'About Us | Sanduwara Lanka Coconut Raw Materials',
    description:
      'Learn how Sanduwara Lanka collects and prepares coconut husks and coconut husk chips from Sri Lanka’s coconut-growing regions.',
    canonicalPath: '/about',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const { getSectionSlotImage, getSectionSlotAlt } = useFirebase();

  const resourceSlotIds = ['about_resource_1', 'about_resource_2', 'about_resource_3'] as const;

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
            <span>About Sanduwara Lanka</span>
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
          </div>

          <h1
            data-gsap="hero-title"
            className="font-display text-3xl sm:text-5xl font-semibold text-white lg:text-[#142419] leading-[1.12] tracking-tight"
          >
            Nature&apos;s Best.{' '}
            <em className="italic text-[#88E290] lg:text-[#225D2B] font-medium">Our Promise.</em>
          </h1>

          <p
            data-gsap="hero-subtitle"
            className="mt-4 text-xs sm:text-sm text-white/85 lg:text-[#526157] max-w-xl mx-auto leading-relaxed"
          >
            We connect Sri Lanka&apos;s coconut-growing regions with businesses
            that depend on quality natural raw materials.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            <div data-gsap-col="left" className="lg:col-span-6">
              <OrganicPhoto
                src={getSectionSlotImage('about_hero_feature', SITE_IMAGES.heroHusks)}
                alt={getSectionSlotAlt('about_hero_feature', 'Coconut husks harvested in Sri Lanka')}
                variant="husks"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div data-gsap-col="right" className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
                <span>Direct Agricultural Sourcing</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] tracking-tight leading-tight">
                Connecting Sri Lankan Coconut Plantations with Commercial Buyers
              </h2>
              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed">
                Operating from {CONTACT_INFO.locationShort} within Sri
                Lanka&apos;s Coconut Triangle, Sanduwara Lanka works directly
                with regional estates and collection points to gather mature
                coconut husks and prepare natural raw materials.
              </p>
              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed">
                Whether you require raw coconut husks or processed coconut husk
                chips for horticulture and growing media, we focus on practical
                quality sorting, honest lead times, and direct communication.
              </p>

              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-100">
                {WHY_METRICS.map((metric) => (
                  <div key={metric.value}>
                    <span
                      data-gsap="count-up"
                      data-gsap-value={metric.value}
                      className="text-base sm:text-lg font-extrabold text-[#142419] block tabular-nums"
                    >
                      {metric.value}
                    </span>
                    <span className="text-[11px] text-[#526157]">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sage Pillars Card */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-3xl bg-[#F2F5EE] border border-[#225D2B]/10 p-8 sm:p-10 soft-card-shadow">
          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-[#142419]/10"
          >
            {FEATURE_STRIP_ITEMS.map((item, idx) => (
              <div
                key={item.title}
                data-gsap-card
                className={`${
                  idx === 0
                    ? 'lg:pr-6'
                    : idx === FEATURE_STRIP_ITEMS.length - 1
                      ? 'lg:pl-6'
                      : 'lg:px-6'
                }`}
              >
                <span className="w-10 h-10 rounded-full bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center mb-4">
                  <LineIcon name={item.icon} className="w-4 h-4" />
                </span>
                <h3 className="font-sans text-sm font-bold text-[#142419]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-[#526157] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resource Utilization */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="section-header"
            className="text-center max-w-xl mx-auto mb-12"
          >
            <div className="inline-flex items-center justify-center gap-2.5 text-xs font-semibold text-[#225D2B] mb-2">
              <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
              <span>Resource Utilization</span>
              <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] tracking-tight">
              Making More of Nature&apos;s Resources
            </h2>
          </div>

          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {RESOURCE_UTILIZATION_FLOW.map((item, idx) => (
              <div
                key={item.title}
                data-gsap-card
                className="p-6 rounded-2xl bg-[#F9FAF6] border border-slate-200/70 flex flex-col items-start"
              >
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-sm mb-4 bg-[#E8EFE4]">
                  {getSectionSlotImage(resourceSlotIds[idx], item.image) ? (
                    <img
                      src={getSectionSlotImage(resourceSlotIds[idx], item.image)}
                      alt={getSectionSlotAlt(resourceSlotIds[idx], item.title)}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full animate-pulse bg-[#E2EBDD]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3 className="font-sans text-sm font-bold text-[#142419]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#526157] leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactCtaBanner />
    </div>
  );
};
