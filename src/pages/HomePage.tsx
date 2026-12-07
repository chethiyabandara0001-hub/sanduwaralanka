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

export const HomePage: React.FC = () => {
  useSeo({
    title: 'Sanduwara Lanka | Natural Coconut Materials for Commercial Buyers',
    description:
      'From Sri Lankan plantations to your business — quality coconut husks and coconut husk chips with reliable bulk supply.',
    canonicalPath: '/',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const testimonialRef = useRef<HTMLDivElement | null>(null);
  const { liveCatalogMaterials, liveSiteImages } = useFirebase();
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const heroImageSrc = liveSiteImages.heroHusks || SITE_IMAGES.heroHusks;

  const materialsList =
    liveCatalogMaterials.length >= 2 ? liveCatalogMaterials : MATERIALS;

  const husksItem =
    materialsList.find((m) => m.slug === 'coconut-husks') || MATERIALS[0];
  const chipsItem =
    materialsList.find((m) => m.slug === 'coconut-husk-chips') || MATERIALS[1];

  const rangeCards = [
    {
      title: husksItem.name,
      image: husksItem.image || SITE_IMAGES.heroHusks,
      alt: husksItem.imageAlt,
      to: `/products#${husksItem.slug}`,
    },
    {
      title: chipsItem.name,
      image: chipsItem.image || SITE_IMAGES.huskChips,
      alt: chipsItem.imageAlt,
      to: `/products#${chipsItem.slug}`,
    },
    {
      title: 'Bulk Baled Supply',
      image: liveSiteImages.supplyBales || SITE_IMAGES.supplyBales,
      alt: 'Baled coconut materials ready for bulk dispatch',
      to: '/contact?material=Bulk%20Baled%20Supply',
    },
  ];

  const processGallery = [
    {
      label: '01 · Plantation Collection',
      image: liveSiteImages.heroHusks || SITE_IMAGES.heroHusks,
    },
    {
      label: '02 · Open-Yard Preparation',
      image: liveSiteImages.preparationYard || SITE_IMAGES.preparationYard,
    },
    {
      label: '03 · Cut Husk Chips',
      image: liveSiteImages.huskChips || SITE_IMAGES.huskChips,
    },
    {
      label: '04 · Bulk Bale Dispatch',
      image: liveSiteImages.supplyBales || SITE_IMAGES.supplyBales,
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
      {/* 1. HERO SECTION — Full Right-Half Highlighted Photograph with Left & Bottom Edge Fade */}
      <section className="relative overflow-hidden bg-[#F8FAF5] pt-0 pb-16 lg:pt-16 lg:pb-20">
        {/* Full Entire Right Half Photographic Layer */}
        <div className="relative w-full h-[300px] sm:h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 lg:h-full overflow-hidden">
          <div
            data-gsap="parallax-frame"
            className="w-full h-full relative overflow-hidden"
          >
            <img
              data-gsap-image
              src={heroImageSrc}
              alt="Coconut husks harvested beneath sunlit Sri Lankan palm trees"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center contrast-[1.04] saturate-[1.08]"
            />
          </div>

          {/* Targeted Left-Border Fade into Hero Background (desktop) */}
          <div
            className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-36 xl:w-44 bg-gradient-to-r from-[#F8FAF5] via-[#F8FAF5]/55 to-transparent"
            aria-hidden="true"
          />

          {/* Targeted Bottom-Border Fade into Hero Background */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-28 lg:h-32 bg-gradient-to-t from-[#F8FAF5] via-[#F8FAF5]/55 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Left Half Editorial Copy + Bottom Trust Bar */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-0">
          <div className="lg:w-1/2 lg:pr-12">
            <div
              data-gsap="hero-badge"
              className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B] mb-4"
            >
              <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
              <span>Sri Lankan Coconut Raw Materials</span>
            </div>

            <h1
              data-gsap="hero-title"
              className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#142419] leading-[1.07] tracking-tight text-balance"
            >
              Natural Coconut Materials for a{' '}
              <em className="italic text-[#225D2B] font-medium">Better</em>{' '}
              Tomorrow
            </h1>

            <p
              data-gsap="hero-subtitle"
              className="mt-5 text-sm sm:text-[15px] text-[#526157] leading-relaxed max-w-md"
            >
              From Sri Lankan plantations to your business — quality coconut
              husks and coconut husk chips with dependable supply.
            </p>

            <div
              data-gsap="hero-actions"
              className="mt-7 flex flex-wrap items-center gap-5"
            >
              <Link
                to="/products"
                className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-6 py-3.5 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs whitespace-nowrap"
              >
                <span>Explore Our Products</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/process"
                className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#142419] hover:text-[#225D2B] transition-colors whitespace-nowrap"
              >
                <span
                  className="w-8 h-8 rounded-full border border-[#142419]/25 flex items-center justify-center text-[#225D2B]"
                  aria-hidden="true"
                >
                  ▶
                </span>
                <span>Learn More</span>
              </Link>
            </div>
          </div>

          {/* Hero Bottom Trust Bar — Unified Container for the 3 Highlights */}
          <div
            data-gsap="hero-trust"
            className="mt-10 lg:mt-14 pt-6 border-t border-[#142419]/10 flex items-center justify-start"
          >
            <div className="inline-flex flex-wrap items-center gap-y-3 sm:gap-y-0 sm:divide-x divide-[#142419]/15 bg-white/95 backdrop-blur-md border border-[#142419]/10 rounded-2xl px-6 py-4 sm:px-8 sm:py-5 soft-card-shadow">
              {HERO_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item.label}
                  data-gsap="hero-trust-item"
                  className={`flex items-center gap-3 ${
                    idx === 0
                      ? 'pr-6 sm:pr-7'
                      : idx === HERO_HIGHLIGHTS.length - 1
                        ? 'sm:pl-7'
                        : 'pr-6 sm:px-7'
                  }`}
                >
                  <LineIcon
                    name={item.icon}
                    className="w-5 h-5 text-[#225D2B] shrink-0"
                  />
                  <span className="text-xs sm:text-[13px] font-semibold text-[#142419] leading-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-COLUMN SAGE FEATURE STRIP CARD */}
      <section className="relative z-20 -mt-7 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 px-6 py-6 sm:px-8 sm:py-7 soft-card-shadow">
            <div
              data-gsap="stagger-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#142419]/10"
            >
              {FEATURE_STRIP_ITEMS.map((item, idx) => (
                <div
                  key={item.title}
                  data-gsap-card
                  className={`flex items-start gap-3.5 ${
                    idx === 0
                      ? 'lg:pr-6'
                      : idx === FEATURE_STRIP_ITEMS.length - 1
                        ? 'lg:pl-6'
                        : 'lg:px-6'
                  }`}
                >
                  <span className="w-10 h-10 rounded-full bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center shrink-0">
                    <LineIcon name={item.icon} className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-sans text-xs sm:text-[13px] font-bold text-[#142419] tracking-tight">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-[11px] text-[#526157] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR MATERIALS / DISCOVER OUR CORE RANGE */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center"
          >
            {/* Left Intro */}
            <div data-gsap-col="left" className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
                <span>Our Materials</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#142419] leading-[1.15]">
                Discover Our
                <br />
                Core Range
              </h2>

              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed max-w-xs">
                From raw coconut husks to sun-cured coconut husk chips, find the
                right natural material for your operation.
              </p>

              <div className="pt-1">
                <Link
                  to="/products"
                  className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>Browse All Products</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 3 Vertical Overlay Cards */}
            <div className="lg:col-span-8">
              <div
                data-gsap="stagger-grid"
                className="grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                {rangeCards.map((card, idx) => (
                  <Link
                    key={card.title}
                    data-gsap-card
                    data-gsap-hover="card"
                    to={card.to}
                    className={`group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#142419] block ${
                      idx === 1
                        ? 'sm:-top-3.5 z-10 shadow-lg shadow-[#142419]/15 ring-1 ring-white/15'
                        : 'soft-card-shadow'
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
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
      </section>

      {/* 4. WHY CHOOSE SANDUWARA LANKA? / NATURE'S BEST. OUR PROMISE. */}
      <section className="py-16 lg:py-24 bg-[#006994] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center"
          >
            {/* Left Organic Photo + Floating 100% Card */}
            <div
              data-gsap-col="left"
              className="lg:col-span-5 relative pb-4 sm:pb-0"
            >
              <div
                data-gsap="parallax-frame"
                className="organic-cutout-frame overflow-hidden aspect-[4/3] bg-[#005275] soft-card-shadow ring-1 ring-white/15"
              >
                <img
                  data-gsap-image
                  src={husksItem.image || SITE_IMAGES.heroHusks}
                  alt="Matured coconut husks stacked at Kurunegala sourcing hub"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div
                data-gsap="float"
                className="absolute -bottom-2 right-4 sm:right-6 bg-white rounded-2xl border border-slate-100 px-5 py-3.5 soft-card-shadow inline-flex items-center gap-3"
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

              <div className="pt-2">
                <Link
                  to="/about"
                  className="bg-white hover:bg-[#EAF6FA] text-[#005275] text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>About Us</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 3 Vertical Metrics */}
            <div
              data-gsap-col="right"
              className="lg:col-span-3 lg:border-l lg:border-white/25 lg:pl-8 space-y-6"
            >
              {WHY_METRICS.map((metric) => (
                <div key={metric.value} className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0">
                    <LineIcon name={metric.icon} className="w-5 h-5" />
                  </span>
                  <div className="leading-tight">
                    <span
                      data-gsap="count-up"
                      data-gsap-value={metric.value}
                      className="font-sans text-xl font-extrabold text-white block tabular-nums"
                    >
                      {metric.value}
                    </span>
                    <span className="text-[11px] text-white/85">
                      {metric.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR PROCESS / CRAFTED PROCESS, DEPENDABLE SUPPLY */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            {/* Left Intro */}
            <div data-gsap-col="left" className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
                <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
                <span>Our Process</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#142419] leading-[1.15]">
                Crafted Process,
                <br />
                Dependable Supply
              </h2>

              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed max-w-xs">
                Explore how we collect, sort, sun-dry, and pack coconut raw
                materials for commercial buyers.
              </p>

              <div className="pt-1">
                <Link
                  to="/process"
                  className="bg-white hover:bg-[#F2F5EE] text-[#142419] border border-[#225D2B]/30 text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors"
                >
                  <span>View Full Process</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right 2x2 Larger Photo Cards */}
            <div className="lg:col-span-8">
              <div
                data-gsap="stagger-grid"
                className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6"
              >
                {processGallery.map((item) => (
                  <Link
                    key={item.label}
                    data-gsap-card
                    data-gsap-hover="card"
                    to="/process"
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F2F5EE] soft-card-shadow block"
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CLIENT PERSPECTIVES + GOOGLE MAP SIDE-BY-SIDE */}
      <section className="pb-16 lg:pb-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
          >
            {/* Left: Trusted by Nurseries and Processors Testimonial Card */}
            <div
              data-gsap-col="left"
              className="lg:col-span-6 rounded-3xl bg-[#EFF3EA] border border-[#225D2B]/12 px-6 py-8 sm:px-9 sm:py-10 flex flex-col justify-between soft-card-shadow"
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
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

                  {/* Prev/Next Circular Controls */}
                  <div className="flex items-center gap-2 shrink-0 pt-1">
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

                {/* Quote Body */}
                <div ref={testimonialRef} className="space-y-5 pt-2">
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
              </div>

              <div className="mt-8 pt-5 border-t border-[#142419]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#526157]">
                <span>Direct supply from Rasnayakapura, Nikawaratiya</span>
                <Link
                  to="/contact"
                  className="font-semibold text-[#225D2B] hover:text-[#142419] transition-colors inline-flex items-center gap-1"
                >
                  <span>Request a Quote</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right: Interactive Google Map (7°45'02.4"N 80°00'30.5"E) */}
            <div data-gsap-col="right" className="lg:col-span-6 flex">
              <OperationsGoogleMap className="w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* 7. DARK FOREST GREEN SPLIT CTA BANNER */}
      <ContactCtaBanner />
    </div>
  );
};
