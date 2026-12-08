import React, { useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  BUYER_TESTIMONIALS,
  FEATURE_STRIP_ITEMS,
  HERO_HIGHLIGHTS,
  MATERIALS,
  SITE_IMAGES,
  WHY_METRICS,
} from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useSeo } from '../hooks/useSeo';
import { animateSwap } from '../services/gsap-motion';
import { LineIcon } from '../components/LineIcon';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import { OperationsGoogleMap } from '../components/OperationsGoogleMap';
import { SiteVideosSection } from '../components/SiteVideosSection';
import { HorizontalVideoGallery } from '../components/HorizontalVideoGallery';

export const HomePage: React.FC = () => {
  useSeo({
    title: 'Sanduwara Lanka | Natural Coconut Materials for Commercial Buyers',
    description:
      'From Sri Lankan plantations to your business — quality coconut husks and coconut husk chips with reliable bulk supply.',
    canonicalPath: '/',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const testimonialRef = useRef<HTMLDivElement | null>(null);
  const {
    liveCatalogMaterials,
    liveSiteImages,
    siteImagesReady,
    materialsReady,
    getSectionSlotImage,
    getSectionSlotAlt,
  } = useFirebase();
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const heroImageSrc = getSectionSlotImage('home_hero_slide_1', SITE_IMAGES.heroHusks);

  const materialsList =
    liveCatalogMaterials.length >= 2 ? liveCatalogMaterials : MATERIALS;

  const husksItem =
    materialsList.find((m) => m.slug === 'coconut-husks') || MATERIALS[0];
  const chipsItem =
    materialsList.find((m) => m.slug === 'coconut-husk-chips') || MATERIALS[1];

  const husksRangeImage = getSectionSlotImage(
    'home_hero_slide_2',
    materialsReady ? husksItem.image || SITE_IMAGES.heroHusks : ''
  );
  const chipsRangeImage = getSectionSlotImage(
    'home_why_choose_main',
    materialsReady ? chipsItem.image || SITE_IMAGES.huskChips : ''
  );
  const whyChooseImage = getSectionSlotImage(
    'home_process_step_4',
    materialsReady ? husksItem.image || SITE_IMAGES.heroHusks : ''
  );

  const rangeCards = [
    {
      title: husksItem.name,
      image: husksRangeImage,
      alt: getSectionSlotAlt('home_hero_slide_2', husksItem.imageAlt),
      to: `/products#${husksItem.slug}`,
    },
    {
      title: chipsItem.name,
      image: chipsRangeImage,
      alt: getSectionSlotAlt('home_why_choose_main', chipsItem.imageAlt),
      to: `/products#${chipsItem.slug}`,
    },
    {
      title: 'Bulk Baled Supply',
      image: liveSiteImages.supplyBales || (siteImagesReady ? SITE_IMAGES.supplyBales : ''),
      alt: getSectionSlotAlt(
        'home_process_step_3',
        'Baled coconut materials ready for bulk dispatch'
      ),
      to: '/contact?material=Bulk%20Baled%20Supply',
    },
  ];

  const processGallery = [
    {
      label: '01 · Plantation Collection',
      image: getSectionSlotImage('home_process_step_1', SITE_IMAGES.heroHusks),
    },
    {
      label: '02 · Open-Yard Preparation',
      image: getSectionSlotImage('home_process_step_2', SITE_IMAGES.preparationYard),
    },
    {
      label: '03 · Cut Husk Chips',
      image: getSectionSlotImage('about_resource_2', SITE_IMAGES.huskChips),
    },
    {
      label: '04 · Bulk Bale Dispatch',
      image: getSectionSlotImage('home_process_step_3', SITE_IMAGES.supplyBales),
    },
  ];

  const activeTestimonial =
    BUYER_TESTIMONIALS[testimonialIdx] || BUYER_TESTIMONIALS[0];

  const handlePrevTestimonial = () => {
    setTestimonialIdx(
      (prev) =>
        (prev - 1 + BUYER_TESTIMONIALS.length) % BUYER_TESTIMONIALS.length
    );
    window.requestAnimationFrame(() =>
      animateSwap(testimonialRef.current, 'prev')
    );
  };

  const handleNextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % BUYER_TESTIMONIALS.length);
    window.requestAnimationFrame(() =>
      animateSwap(testimonialRef.current, 'next')
    );
  };

  return (
    <div ref={pageRef} className="bg-white text-[#142419]">
      {/* 1. HERO SECTION — Full-Screen Hero Image with White Text on Mobile; Right-Half Split with Edge Fade on Desktop */}
      <section className="relative overflow-hidden bg-[#0B1C10] lg:bg-white min-h-[100svh] lg:min-h-0 flex flex-col justify-end pt-24 pb-8 sm:pb-12 lg:block lg:pt-16 lg:pb-20">
        {/* Photographic Layer: Full Screen on Mobile, Right 65% on Horizontal/Desktop */}
        <div className="absolute inset-0 w-full h-full lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[65%] lg:h-full overflow-hidden">
          <div
            data-gsap="parallax-frame"
            className="w-full h-full relative overflow-hidden bg-[#10281A]"
          >
            {heroImageSrc ? (
              <img
                data-gsap-image
                src={heroImageSrc}
                alt="Coconut husks harvested beneath sunlit Sri Lankan palm trees"
                loading="eager"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center contrast-[1.04] saturate-[1.08]"
              />
            ) : (
              <div
                className="w-full h-full animate-pulse bg-[#15341B]"
                aria-hidden="true"
              />
            )}
          </div>

          {/* Mobile Full-Screen Cinematic Gradient Scrim (ensures crisp white text & transparent header contrast) */}
          <div
            className="pointer-events-none lg:hidden absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-[#0B1C10]/95"
            aria-hidden="true"
          />

          {/* Targeted Left-Border Fade into Hero Background (desktop only) */}
          <div
            className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-44 xl:w-56 bg-gradient-to-r from-white via-white/65 to-transparent"
            aria-hidden="true"
          />

          {/* Targeted Bottom-Border Fade into Hero Background (desktop only) */}
          <div
            className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/60 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Editorial Copy + Bottom Trust Bar (White on Mobile, Dark Botanical on Desktop) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-0">
          <div className="lg:w-1/2 lg:pr-12">
            <div
              data-gsap="hero-badge"
              className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#9AE6A0] lg:text-[#225D2B] mb-3.5 lg:mb-4"
            >
              <span
                className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]"
                aria-hidden="true"
              />
              <span>Sri Lankan Coconut Raw Materials</span>
            </div>

            <h1
              data-gsap="hero-title"
              className="font-display text-[36px] sm:text-5xl lg:text-[54px] font-semibold text-white lg:text-[#142419] leading-[1.07] tracking-tight text-balance drop-shadow-xs lg:drop-shadow-none"
            >
              Natural Coconut Materials for a{' '}
              <em className="italic text-[#88E290] lg:text-[#225D2B] font-medium">
                Better
              </em>{' '}
              Tomorrow
            </h1>

            <p
              data-gsap="hero-subtitle"
              className="mt-4 lg:mt-5 text-sm sm:text-[15px] text-white/90 lg:text-[#526157] leading-relaxed max-w-md"
            >
              From Sri Lankan plantations to your business — quality coconut
              husks and coconut husk chips with dependable supply.
            </p>

            <div
              data-gsap="hero-actions"
              className="mt-6 lg:mt-7 flex flex-wrap items-center gap-3.5 sm:gap-5"
            >
              <Link
                to="/products"
                className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-6 py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-md lg:shadow-xs whitespace-nowrap border border-white/15 lg:border-0"
              >
                <span>Explore Our Products</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/process"
                className="inline-flex items-center gap-2.5 text-xs font-semibold text-white hover:text-[#9AE6A0] lg:text-[#142419] lg:hover:text-[#225D2B] transition-colors whitespace-nowrap"
              >
                <span
                  className="w-9 h-9 lg:w-8 lg:h-8 rounded-full border border-white/35 bg-white/12 lg:bg-transparent lg:border-[#142419]/25 flex items-center justify-center text-[#9AE6A0] lg:text-[#225D2B]"
                  aria-hidden="true"
                >
                  ▶
                </span>
                <span>Learn More</span>
              </Link>
            </div>
          </div>

          {/* Hero Bottom Trust Bar — Distinct 3-Column Frosted Glass Strip on Mobile, Unified Pill Card on Desktop */}
          <div
            data-gsap="hero-trust"
            className="mt-8 lg:mt-12 flex items-center justify-start"
          >
            <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center gap-2 sm:gap-0 sm:divide-x divide-white/15 lg:divide-[#142419]/15 bg-white/12 lg:bg-white/95 backdrop-blur-md border border-white/20 lg:border-[#142419]/10 rounded-2xl p-3 sm:px-8 sm:py-5 soft-card-shadow">
              {HERO_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item.label}
                  data-gsap="hero-trust-item"
                  className={`flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3 ${
                    idx === 0
                      ? 'sm:pr-7'
                      : idx === HERO_HIGHLIGHTS.length - 1
                        ? 'sm:pl-7'
                        : 'sm:px-7'
                  }`}
                >
                  <LineIcon
                    name={item.icon}
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#88E290] lg:text-[#225D2B] shrink-0"
                  />
                  <span className="text-[11px] sm:text-[13px] font-semibold text-white lg:text-[#142419] leading-tight">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-COLUMN SAGE FEATURE STRIP CARD (2x2 Bento Grid on Mobile, 4-Column Row on Desktop) */}
      <section className="relative z-20 mt-5 lg:-mt-7 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="hero-strip"
            className="rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 px-4 py-6 sm:px-8 sm:py-10 lg:px-10 lg:py-12 min-h-[168px] lg:min-h-[184px] flex items-center soft-card-shadow"
          >
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-[#142419]/10">
              {FEATURE_STRIP_ITEMS.map((item, idx) => (
                <div
                  key={item.title}
                  className={`flex flex-col sm:flex-row items-start gap-3 sm:gap-4 bg-white/85 lg:bg-transparent p-4 sm:p-5 lg:py-2 lg:px-0 rounded-xl border border-[#225D2B]/10 lg:border-0 ${
                    idx === 0
                      ? 'lg:pr-7'
                      : idx === FEATURE_STRIP_ITEMS.length - 1
                        ? 'lg:pl-7'
                        : 'lg:px-7'
                  }`}
                >
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center shrink-0">
                    <LineIcon name={item.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                  <div>
                    <h2 className="font-sans text-xs sm:text-sm font-bold text-[#142419] tracking-tight">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-[11px] sm:text-xs text-[#526157] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR MATERIALS / DISCOVER OUR CORE RANGE (Distinct 2+1 Asymmetric Bento Grid on Mobile) */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center"
          >
            {/* Left Intro */}
            <div data-gsap-col="left" className="lg:col-span-4 space-y-3.5 sm:space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
                <span>Our Materials</span>
              </div>

              <div className="flex items-end justify-between gap-4 lg:block">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#142419] leading-[1.15]">
                  Discover Our
                  <br />
                  Core Range
                </h2>

                <Link
                  to="/products"
                  className="lg:hidden bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors shadow-xs shrink-0"
                >
                  <span>All Products</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed max-w-md lg:max-w-xs">
                From raw coconut husks to sun-cured coconut husk chips, find the
                right natural material for your operation.
              </p>

              <div className="hidden lg:block pt-1">
                <Link
                  to="/products"
                  className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>Browse All Products</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 3 Overlay Cards: 2+1 Bento on Mobile, 3-Column with Elevated Middle Card on Tablet/Desktop */}
            <div className="lg:col-span-8">
              <div
                data-gsap="stagger-grid"
                className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 pt-2 sm:pt-0"
              >
                {rangeCards.map((card, idx) => (
                  <Link
                    key={card.title}
                    data-gsap-card
                    data-gsap-hover="card"
                    to={card.to}
                    className={`group relative rounded-2xl overflow-hidden bg-[#142419] block ${
                      idx === 2
                        ? 'col-span-2 sm:col-span-1 aspect-[16/9] sm:aspect-[3/4] soft-card-shadow'
                        : idx === 1
                          ? 'aspect-[3/4] -top-2.5 sm:-top-3.5 z-10 shadow-lg shadow-[#142419]/15 ring-1 ring-white/15'
                          : 'aspect-[3/4] soft-card-shadow'
                    }`}
                  >
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full animate-pulse bg-[#1A3121]"
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-3.5 bottom-3.5 text-white">
                      <h3 className="font-sans text-xs sm:text-sm font-bold leading-snug">
                        {card.title}
                      </h3>
                      <span
                        className="mt-1 inline-block text-xs text-white/85 group-hover:translate-x-1 transition-transform"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Wide 3-Video Horizontal Gallery connected to Firebase -> Google Drive */}
        <HorizontalVideoGallery />
      </section>

      {/* 4. WHY CHOOSE SANDUWARA LANKA? / NATURE'S BEST. OUR PROMISE. */}
      <section className="py-14 sm:py-16 lg:py-24 bg-[#006994] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            {/* Left Organic Photo + Floating 100% Card */}
            <div
              data-gsap-col="left"
              className="lg:col-span-5 relative pb-3 sm:pb-0"
            >
              <div
                data-gsap="parallax-frame"
                className="organic-cutout-frame overflow-hidden aspect-[16/10] sm:aspect-[4/3] bg-[#005275] soft-card-shadow ring-1 ring-white/15"
              >
                {whyChooseImage ? (
                  <img
                    data-gsap-image
                    src={whyChooseImage}
                    alt={getSectionSlotAlt(
                      'home_process_step_4',
                      'Matured coconut husks stacked at Kurunegala sourcing hub'
                    )}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div
                    className="w-full h-full animate-pulse bg-[#005B80]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div
                data-gsap="float"
                className="absolute -bottom-2 right-4 sm:right-6 bg-white rounded-2xl border border-slate-100 px-4 py-3 sm:px-5 sm:py-3.5 soft-card-shadow inline-flex items-center gap-3"
              >
                <span className="w-8 h-8 rounded-full bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center shrink-0">
                  <LineIcon name="sprout" className="w-4 h-4" />
                </span>
                <div className="leading-tight">
                  <span
                    data-gsap="count-up"
                    data-gsap-value="100%"
                    className="font-sans text-base font-extrabold text-[#142419] block tabular-nums"
                  >
                    100%
                  </span>
                  <span className="text-[11px] font-semibold text-[#526157]">
                    Natural Origin
                  </span>
                </div>
              </div>
            </div>

            {/* Center Editorial Promise Copy */}
            <div data-gsap="reveal" className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#B6EAF7]">
                <span className="w-6 h-[1.5px] bg-[#B6EAF7]" aria-hidden="true" />
                <span>Why Choose Us?</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-[1.15]">
                Nature&apos;s Best.
                <br />
                Our Promise.
              </h2>

              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                We are committed to supplying clean, plantation-sourced coconut
                raw materials with honest grading and reliable coordination.
              </p>

              <div className="pt-1">
                <Link
                  to="/about"
                  className="bg-white hover:bg-[#EAF6FA] text-[#005275] text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>About Us</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 3 Metrics: Horizontal 3-Column Glass Strip on Mobile, Vertical Stack on Desktop */}
            <div
              data-gsap-col="right"
              className="lg:col-span-3 lg:border-l lg:border-white/25 lg:pl-8 grid grid-cols-3 lg:grid-cols-1 gap-2.5 lg:gap-0 lg:space-y-6"
            >
              {WHY_METRICS.map((metric) => (
                <div
                  key={metric.value}
                  className="flex flex-col lg:flex-row items-center lg:items-center text-center lg:text-left gap-2 lg:gap-3.5 bg-white/10 lg:bg-transparent p-3 lg:p-0 rounded-2xl border border-white/15 lg:border-0"
                >
                  <span className="w-9 h-9 lg:w-11 lg:h-11 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0">
                    <LineIcon name={metric.icon} className="w-4 h-4 lg:w-5 lg:h-5" />
                  </span>
                  <div className="leading-tight">
                    <span
                      data-gsap="count-up"
                      data-gsap-value={metric.value}
                      className="font-sans text-sm sm:text-lg lg:text-xl font-extrabold text-white block tabular-nums"
                    >
                      {metric.value}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-white/85 block mt-0.5">
                      {metric.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR PROCESS / CRAFTED PROCESS, DEPENDABLE SUPPLY (2x2 Visual Mosaic on Mobile & Desktop) */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            {/* Left Intro */}
            <div data-gsap-col="left" className="lg:col-span-4 space-y-3.5 sm:space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
                <span>Our Process</span>
              </div>

              <div className="flex items-end justify-between gap-4 lg:block">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#142419] leading-[1.15]">
                  Crafted Process,
                  <br />
                  Dependable Supply
                </h2>

                <Link
                  to="/process"
                  className="lg:hidden bg-white hover:bg-[#F2F5EE] text-[#142419] border border-[#225D2B]/30 text-xs font-semibold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <span>Full Process</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed max-w-md lg:max-w-xs">
                Explore how we collect, sort, sun-dry, and pack coconut raw
                materials for commercial buyers.
              </p>

              <div className="hidden lg:block pt-1">
                <Link
                  to="/process"
                  className="bg-white hover:bg-[#F2F5EE] text-[#142419] border border-[#225D2B]/30 text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors"
                >
                  <span>View Full Process</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 2x2 Mosaic Photo Cards */}
            <div className="lg:col-span-8">
              <div
                data-gsap="stagger-grid"
                className="grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6"
              >
                {processGallery.map((item) => (
                  <Link
                    key={item.label}
                    data-gsap-card
                    data-gsap-hover="card"
                    to="/process"
                    className="group relative aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-[#F2F5EE] soft-card-shadow block"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.label}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full animate-pulse bg-[#E2EBDD]"
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-3 bottom-2.5 text-[11px] font-semibold text-white sm:opacity-0 sm:group-hover:opacity-100 transition-opacity leading-snug">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5B. ADDITIONAL GOOGLE DRIVE OPERATION VIDEOS (4th+ VIDEOS WHEN PRESENT) */}
      <SiteVideosSection startIndex={3} />

      {/* 6. CLIENT PERSPECTIVES / ROUNDED SOFT-SAGE TESTIMONIAL CARD */}
      <section className="pb-12 sm:pb-14 lg:pb-16 pt-12 sm:pt-14 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="reveal"
            className="rounded-3xl bg-[#EFF3EA] px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Heading + Mobile Controls */}
              <div className="lg:col-span-4 flex items-end justify-between gap-4 lg:block space-y-0 lg:space-y-3">
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                    <span
                      className="w-6 h-[1.5px] bg-[#225D2B]"
                      aria-hidden="true"
                    />
                    <span>Buyer Perspectives</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] leading-tight">
                    Trusted by Nurseries and Processors
                  </h2>
                </div>

                {/* Mobile Prev/Next Circular Controls */}
                <div className="flex lg:hidden items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrevTestimonial}
                    aria-label="Previous buyer perspective"
                    className="w-10 h-10 rounded-full bg-white hover:bg-[#225D2B] text-[#142419] hover:text-white border border-slate-200/70 flex items-center justify-center transition-colors shadow-xs"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={handleNextTestimonial}
                    aria-label="Next buyer perspective"
                    className="w-10 h-10 rounded-full bg-white hover:bg-[#225D2B] text-[#142419] hover:text-white border border-slate-200/70 flex items-center justify-center transition-colors shadow-xs"
                  >
                    →
                  </button>
                </div>
              </div>

              {/* Center Quote */}
              <div ref={testimonialRef} className="lg:col-span-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span
                    className="font-display text-4xl leading-none text-[#C4D4BC] select-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <blockquote className="text-xs sm:text-sm text-[#142419] leading-relaxed font-medium">
                    &ldquo;{activeTestimonial.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="flex items-center gap-3 pl-7">
                  <span className="w-9 h-9 rounded-full bg-[#225D2B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {activeTestimonial.author.slice(0, 1)}
                  </span>
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-[#142419] block">
                      {activeTestimonial.author}
                    </span>
                    <span className="text-[11px] text-[#526157]">
                      {activeTestimonial.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop Right Prev/Next Circular Controls */}
              <div className="hidden lg:flex lg:col-span-2 items-center lg:justify-end gap-2">
                <button
                  type="button"
                  onClick={handlePrevTestimonial}
                  aria-label="Previous buyer perspective"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#225D2B] text-[#142419] hover:text-white border border-slate-200/70 flex items-center justify-center transition-colors shadow-xs"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={handleNextTestimonial}
                  aria-label="Next buyer perspective"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#225D2B] text-[#142419] hover:text-white border border-slate-200/70 flex items-center justify-center transition-colors shadow-xs"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FULL-WIDTH HORIZONTAL GOOGLE MAP UNDERNEATH TESTIMONIAL SECTION */}
      <section className="w-full bg-[#15341B]">
        <OperationsGoogleMap fullBleed />
      </section>

      {/* 8. DARK FOREST GREEN SPLIT CTA BANNER */}
      <ContactCtaBanner />
    </div>
  );
};
