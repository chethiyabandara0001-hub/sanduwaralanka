import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { LineIcon } from '../components/LineIcon';
import { LocationMapSection } from '../components/LocationMapSection';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import {
  BUSINESS_INFO,
  PROCESS_STEPS,
  SITE_IMAGES,
  WHY_CHOOSE_US,
} from '../lib/catalog';
import { MATERIAL_STOCK_OPTIONS } from '../lib/admin';
import type { MaterialStockStatus } from '../types';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { animateSwap } from '../services/gsap-motion';

interface HeroSlide {
  slotId: string;
  tag: string;
  headline: string;
  subheadline: string;
  image: string;
  imageAlt: string;
  caption: string;
}

interface BuyerTestimonial {
  slotId: string;
  quote: string;
  role: string;
  location: string;
  category: string;
  image: string;
  imageAlt: string;
}

const VALUE_PILLARS = [
  {
    title: 'Kurunegala Plantation Belt',
    subtitle: 'Direct sourcing from Dambadeniya & North Western coconut estates.',
    icon: 'agriculture',
  },
  {
    title: 'Careful Husk & Fibre Grading',
    subtitle: 'Sorted for maturity, fibre resilience, and clean moisture condition.',
    icon: 'fact_check',
  },
  {
    title: 'Flexible B2B Supply Formats',
    subtitle: 'Compressed bales, bulk bags, or loose lorry loads tailored to buyers.',
    icon: 'inventory_2',
  },
  {
    title: 'Direct Trade Communication',
    subtitle: 'Responsive quotations, stock updates, and dispatch coordination.',
    icon: 'support_agent',
  },
] as const;

export const HomePage: React.FC = () => {
  useDocumentTitle(
    'Sanduwara Lanka (PVT) LTD | Coconut Husk, Coir & Plantation Raw Material Supplier'
  );
  const pageRef = useGsapPage<HTMLElement>();
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const testimonialCardRef = useRef<HTMLDivElement | null>(null);
  const firebase = useFirebase();

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const s1 = firebase.getSectionSlotParts('home_hero_slide_1', [
      'Raw Coconut Husk & Coir Supply',
      'Natural Coconut Husk & Plantation Raw Materials.',
      'Dependable bulk supply of matured coconut husks, extracted coir fibre, coco pith, and graded husk chips from Dambadeniya, Kurunegala.',
      'Raw Coconut Husks · Kurunegala, Sri Lanka',
    ]);
    const s2 = firebase.getSectionSlotParts('home_hero_slide_2', [
      'Extracted & Sun-Dried Coir Fibre',
      'Clean, Resilient Coir Fibre Prepared for Industry.',
      'Carefully separated brown and bristle coir fibres sun-cured in open preparation yards for twine, mattress, erosion control, and industrial buyers.',
      'Sun-Cured Golden Coir Fibre · Dambadeniya Yard',
    ]);
    const s3 = firebase.getSectionSlotParts('home_hero_slide_3', [
      "Sri Lanka's Coconut Triangle",
      'Direct Plantation Sourcing with Trade Reliability.',
      'Positioned within the coconut estates of North Western Sri Lanka for steady raw material access, honest grading, and straightforward B2B dispatch.',
      'Coconut Triangle Plantation Belt · Kurunegala District',
    ]);

    return [
      {
        slotId: 'home_hero_slide_1',
        tag: s1[0],
        headline: s1[1],
        subheadline: s1[2],
        image: firebase.getSectionSlotImage('home_hero_slide_1', SITE_IMAGES.heroHusks),
        imageAlt: firebase.getSectionSlotAlt(
          'home_hero_slide_1',
          'Stacks of matured raw coconut husks in Kurunegala, Sri Lanka'
        ),
        caption: s1[3],
      },
      {
        slotId: 'home_hero_slide_2',
        tag: s2[0],
        headline: s2[1],
        subheadline: s2[2],
        image: firebase.getSectionSlotImage('home_hero_slide_2', SITE_IMAGES.coirFibre),
        imageAlt: firebase.getSectionSlotAlt(
          'home_hero_slide_2',
          'Sun-dried golden brown coir fibre bundles ready for baling'
        ),
        caption: s2[3],
      },
      {
        slotId: 'home_hero_slide_3',
        tag: s3[0],
        headline: s3[1],
        subheadline: s3[2],
        image: firebase.getSectionSlotImage(
          'home_hero_slide_3',
          SITE_IMAGES.plantationBanner
        ),
        imageAlt: firebase.getSectionSlotAlt(
          'home_hero_slide_3',
          'Lush coconut plantation landscape in Kurunegala, Sri Lanka'
        ),
        caption: s3[3],
      },
    ];
  }, [firebase]);

  const featuredProducts = useMemo(
    () => firebase.liveCatalogMaterials.slice(0, 4),
    [firebase.liveCatalogMaterials]
  );

  const whyChooseHeader = useMemo(() => {
    const parts = firebase.getSectionSlotParts('home_why_choose_main', [
      'Why Choose Sanduwara Lanka',
      'A Practical Supply Partner Built on Regional Access & Clear Communication.',
      'Buyers working with raw agricultural commodities need reliable information on stock, moisture condition, grading, and dispatch timing. We focus on straightforward execution from our yard in Dambadeniya.',
      "Dambadeniya, Kurunegala · Sri Lanka's Coconut Triangle",
    ]);
    return {
      eyebrow: parts[0],
      headline: parts[1],
      description: parts[2],
      caption: parts[3],
    };
  }, [firebase]);

  const homeProcessGallery = useMemo(() => {
    const slotIds = [
      'home_process_step_1',
      'home_process_step_2',
      'home_process_step_3',
      'home_process_step_4',
    ];
    return PROCESS_STEPS.map((step, idx) => {
      const slotId = slotIds[idx] || 'home_process_step_1';
      const parts = firebase.getSectionSlotParts(slotId, [step.title, step.subtitle]);
      return {
        ...step,
        slotId,
        title: parts[0],
        subtitle: parts[1],
        image: firebase.getSectionSlotImage(slotId, step.image),
        imageAlt: firebase.getSectionSlotAlt(slotId, step.imageAlt),
      };
    });
  }, [firebase]);

  const testimonials = useMemo<BuyerTestimonial[]>(() => {
    const defaults = [
      {
        slotId: 'home_testimonial_1',
        parts: [
          'Consistent husk grading and honest communication on drying times before dispatch. Having a direct contact in the Kurunegala coconut belt makes scheduling regular loads straightforward.',
          'Commercial Nursery & Grow-Media Buyer',
          'Horticultural Substrate Procurement · Sri Lanka',
          'Horticultural & Substrate Supply',
        ],
      },
      {
        slotId: 'home_testimonial_2',
        parts: [
          'The golden coir fibre bundles arrive clean, well-sorted, and at the moisture condition we agreed on. Sanduwara Lanka understands what processing mills look for in raw fibre stock.',
          'Coir Processing & Twine Manufacturing Partner',
          'Industrial Fibre Sourcing · Western Province',
          'Industrial Coir Fibre',
        ],
      },
      {
        slotId: 'home_testimonial_3',
        parts: [
          'When sourcing bulk husk chips and coco pith for export consolidation, clarity on lead times and packing formats matters most. Their team responds quickly on WhatsApp and delivers as discussed.',
          'Agricultural Commodity Export Coordinator',
          'Export Consolidation & Trade · Colombo',
          'Export & Bulk Consolidation',
        ],
      },
    ];

    return defaults.map((item) => {
      const p = firebase.getSectionSlotParts(item.slotId, item.parts);
      return {
        slotId: item.slotId,
        quote: p[0],
        role: p[1],
        location: p[2],
        category: p[3],
        image: firebase.getSectionSlotImage(item.slotId, ''),
        imageAlt: firebase.getSectionSlotAlt(item.slotId, p[1]),
      };
    });
  }, [firebase]);

  const currentHero = heroSlides[activeHeroSlide] ?? heroSlides[0];
  const currentTestimonial = testimonials[activeTestimonial] ?? testimonials[0];

  const selectHeroSlide = (index: number) => {
    setActiveHeroSlide(index);
    animateSwap(heroCopyRef.current);
  };

  const nextHeroSlide = () => {
    const next = (activeHeroSlide + 1) % heroSlides.length;
    selectHeroSlide(next);
  };

  const prevHeroSlide = () => {
    const prev = (activeHeroSlide - 1 + heroSlides.length) % heroSlides.length;
    selectHeroSlide(prev);
  };

  const selectTestimonial = (index: number) => {
    setActiveTestimonial(index);
    animateSwap(testimonialCardRef.current);
  };

  const nextTestimonial = () => {
    const next = (activeTestimonial + 1) % testimonials.length;
    selectTestimonial(next);
  };

  const prevTestimonial = () => {
    const prev = (activeTestimonial - 1 + testimonials.length) % testimonials.length;
    selectTestimonial(prev);
  };

  const getMaterialStatus = (slug: string): MaterialStockStatus => {
    const match = firebase.publishedMaterials.find((item) => item.slug === slug);
    return match?.availabilityStatus || 'in-stock';
  };

  const getStockLabel = (status: MaterialStockStatus): string => {
    return (
      MATERIAL_STOCK_OPTIONS.find((opt) => opt.value === status)?.label ||
      'Available for Dispatch'
    );
  };

  const getStockDotClass = (status: MaterialStockStatus): string => {
    switch (status) {
      case 'in-stock':
        return 'bg-[#1E8E5A]';
      case 'made-to-order':
        return 'bg-[#D49A45]';
      case 'seasonal':
        return 'bg-[#8C5828]';
      case 'limited':
        return 'bg-[#9E3B24]';
    }
  };

  return (
    <main ref={pageRef} className="overflow-hidden">
      {/* SECTION 1: FULL-SCREEN HERO BANNER WITH INTERACTIVE SLIDE SWITCHER */}
      <section className="relative min-h-[92vh] lg:min-h-[94vh] flex items-center pt-28 pb-20 lg:pt-32 lg:pb-24 bg-[#0D2118] text-[#F9F6F0] overflow-hidden">
        {/* Background Slides */}
        <div
          className={`absolute inset-0 z-0 transition-opacity duration-500 ${
            firebase.siteImagesReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.slotId}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                activeHeroSlide === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="w-full h-full object-cover object-center scale-[1.02] transition-transform duration-1000"
              />
            </div>
          ))}
          {/* Layered Dark Emerald & Earthy Gradient Overlays for crisp text legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#07140E]/92 via-[#0B1F16]/80 to-[#0D2118]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081610]/90 via-transparent to-[#081610]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Hero Main Copy */}
            <div ref={heroCopyRef} className="lg:col-span-8 space-y-6">
              <div
                data-gsap="hero-badge"
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-[#D49A45]/45 backdrop-blur-md text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]"
              >
                <span className="w-2 h-2 rounded-full bg-[#D49A45]" />
                <span>{currentHero.tag}</span>
              </div>

              <h1
                data-gsap="hero-title"
                className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold tracking-tight text-white leading-[1.08]"
              >
                {currentHero.headline}
              </h1>

              <p
                data-gsap="hero-subtitle"
                className="text-base sm:text-lg lg:text-xl text-[#EFE8DC]/90 leading-relaxed max-w-2xl font-normal"
              >
                {currentHero.subheadline}
              </p>

              {/* Hero CTAs */}
              <div
                data-gsap="hero-actions"
                className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
              >
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-[#D49A45] hover:bg-[#E0A854] text-[#0D2118] font-semibold text-sm transition-all shadow-md"
                >
                  <MatIcon className="!w-4 !h-4 !text-[18px]">inventory_2</MatIcon>
                  <span>Explore Products &amp; Materials</span>
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white/12 hover:bg-white/18 text-white border border-white/25 font-semibold text-sm backdrop-blur-sm transition-all"
                >
                  <MatIcon className="!w-4 !h-4 !text-[18px]">request_quote</MatIcon>
                  <span>Request a Supply Quotation</span>
                </Link>
              </div>

              {/* Location & Direct Verification Strip */}
              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs sm:text-sm text-[#EFE8DC]/85">
                <div className="inline-flex items-center gap-2">
                  <MatIcon className="!w-4 !h-4 !text-[17px] text-[#D49A45]">
                    place
                  </MatIcon>
                  <span>Dambadeniya, Kurunegala, Sri Lanka</span>
                </div>
                <div className="inline-flex items-center gap-2">
                  <MatIcon className="!w-4 !h-4 !text-[17px] text-[#D49A45]">call</MatIcon>
                  <a
                    href={`tel:${BUSINESS_INFO.phones[0].raw}`}
                    className="hover:text-white transition-colors"
                  >
                    {BUSINESS_INFO.phones[0].display}
                  </a>
                  <span className="opacity-40">/</span>
                  <a
                    href={`tel:${BUSINESS_INFO.phones[1].raw}`}
                    className="hover:text-white transition-colors"
                  >
                    {BUSINESS_INFO.phones[1].display}
                  </a>
                </div>
              </div>
            </div>

            {/* Hero Right Slide Selector & Caption Card */}
            <div data-gsap="hero-visual" className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end">
              <div className="w-full max-w-sm rounded-2xl bg-[#0B1D14]/80 border border-white/15 backdrop-blur-md p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D49A45]">
                    Material Focus 0{activeHeroSlide + 1} / 0{heroSlides.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={prevHeroSlide}
                      aria-label="Previous hero slide"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">west</MatIcon>
                    </button>
                    <button
                      type="button"
                      onClick={nextHeroSlide}
                      aria-label="Next hero slide"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">east</MatIcon>
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-white leading-snug">
                  {currentHero.caption}
                </p>

                {/* Slide indicator pills */}
                <div
                  className="grid grid-cols-3 gap-2 pt-1"
                  role="tablist"
                  aria-label="Hero showcase slides"
                >
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.slotId}
                      type="button"
                      role="tab"
                      aria-selected={activeHeroSlide === idx}
                      aria-label={`Show slide ${idx + 1}: ${slide.tag}`}
                      onClick={() => selectHeroSlide(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeHeroSlide === idx
                          ? 'bg-[#D49A45]'
                          : 'bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 4-PILLAR VALUE PROPOSITION STRIP */}
      <section className="relative z-20 -mt-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {VALUE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                data-gsap-card
                className="rounded-2xl bg-white border border-[#10281E]/10 p-6 warm-card-shadow flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#10281E] text-[#D49A45] flex items-center justify-center shrink-0">
                  <MatIcon className="!w-5 !h-5 !text-[20px]">{pillar.icon}</MatIcon>
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-display font-semibold text-[#10281E]">
                    {pillar.title}
                  </h2>
                  <p className="text-xs text-[#485E50] leading-relaxed">
                    {pillar.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE PRODUCT & MATERIAL RANGE (CLEAN 4-CARD GRID) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Header */}
          <div
            data-gsap="section-header"
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
                <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
                Core Supply Range
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E] leading-tight">
                Coconut Husk, Coir Fibre &amp; Growing Media Prepared for Trade.
              </h2>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10281E] text-[#F9F6F0] text-sm font-semibold hover:bg-[#193B2D] transition-colors self-start md:self-auto"
            >
              <span>View Full Material Catalog</span>
              <MatIcon className="!w-4 !h-4 !text-[17px]">arrow_forward</MatIcon>
            </Link>
          </div>

          {/* 4-Card Product Grid */}
          <div
            data-gsap="stagger-grid"
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity duration-300 ${
              firebase.materialsReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {featuredProducts.map((product) => {
              const liveStatus = getMaterialStatus(product.slug);
              return (
                <article
                  key={product.id}
                  data-gsap-card
                  className="group rounded-2xl bg-white border border-[#10281E]/10 overflow-hidden warm-card-shadow flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    {/* Product Image */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#10281E]">
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/70 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#10281E]/90 text-[#F9F6F0] border border-[#D49A45]/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D49A45]" />
                        {product.highlightBadge}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/95 text-[#10281E] shadow-sm">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${getStockDotClass(liveStatus)}`}
                        />
                        {getStockLabel(liveStatus)}
                      </span>
                    </div>

                    {/* Product Info */}
                    <div className="p-6 space-y-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C5828]">
                        {product.category}
                      </span>
                      <h3 className="text-xl font-display font-semibold text-[#10281E] leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#485E50] leading-relaxed line-clamp-3">
                        {product.shortTagline}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-6 pb-6 pt-3 border-t border-[#10281E]/8 flex items-center justify-between gap-2">
                    <Link
                      to={`/products#${product.slug}`}
                      className="text-xs font-semibold text-[#10281E] hover:text-[#8C5828] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Specifications</span>
                      <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                        arrow_outward
                      </MatIcon>
                    </Link>

                    <Link
                      to={`/contact?product=${encodeURIComponent(product.name)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE8DC] hover:bg-[#10281E] text-[#10281E] hover:text-[#F9F6F0] text-xs font-semibold transition-colors"
                    >
                      <span>Inquire</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY CHOOSE SANDUWARA LANKA (SPLIT SHOWCASE + 6 CAPABILITIES) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#EFE8DC]/65 border-y border-[#10281E]/10">
        <div className="max-w-7xl mx-auto">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
          >
            {/* Left Visual Column */}
            <div data-gsap-col="left" className="lg:col-span-5 space-y-5">
              <div
                data-gsap="parallax-frame"
                className="relative rounded-3xl overflow-hidden border border-[#10281E]/15 aspect-[4/3] warm-card-shadow bg-[#10281E]"
              >
                <img
                  data-gsap-image
                  src={firebase.getSectionSlotImage(
                    'home_why_choose_main',
                    SITE_IMAGES.plantationBanner
                  )}
                  alt={firebase.getSectionSlotAlt(
                    'home_why_choose_main',
                    'Coconut plantation and husk sourcing in Kurunegala, Sri Lanka'
                  )}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 inset-x-5 text-[#F9F6F0] space-y-1">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#D49A45] font-semibold">
                    Regional Advantage
                  </span>
                  <p className="text-lg font-display font-semibold">
                    {whyChooseHeader.caption}
                  </p>
                </div>
              </div>

              {/* Secondary Photo Strip */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden border border-[#10281E]/12 aspect-[16/10] relative bg-[#10281E]">
                  <img
                    src={firebase.getSectionSlotImage(
                      'home_why_choose_secondary_1',
                      SITE_IMAGES.preparationYard
                    )}
                    alt={firebase.getSectionSlotAlt(
                      'home_why_choose_secondary_1',
                      'Coconut fibre and pith drying in open preparation yard'
                    )}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/70 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-[11px] font-medium text-white">
                    {firebase.getSectionSlotText(
                      'home_why_choose_secondary_1',
                      'Sun-Cured Fibre Preparation'
                    )}
                  </span>
                </div>
                <div className="rounded-2xl overflow-hidden border border-[#10281E]/12 aspect-[16/10] relative bg-[#10281E]">
                  <img
                    src={firebase.getSectionSlotImage(
                      'home_why_choose_secondary_2',
                      SITE_IMAGES.supplyBales
                    )}
                    alt={firebase.getSectionSlotAlt(
                      'home_why_choose_secondary_2',
                      'Baled coir fibre and raw materials stacked for dispatch'
                    )}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/70 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-[11px] font-medium text-white">
                    {firebase.getSectionSlotText(
                      'home_why_choose_secondary_2',
                      'Bundled Coir & Husk Dispatch'
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Content & 6 Cards */}
            <div data-gsap-col="right" className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
                  <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
                  {whyChooseHeader.eyebrow}
                </span>
                <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E] leading-tight">
                  {whyChooseHeader.headline}
                </h2>
                <p className="text-sm sm:text-base text-[#485E50] leading-relaxed">
                  {whyChooseHeader.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WHY_CHOOSE_US.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white/90 border border-[#10281E]/10 p-5 space-y-2.5 warm-card-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <LineIcon name={item.icon} />
                      <h3 className="text-base font-display font-semibold text-[#10281E]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SOURCING & PROCESSING AT A GLANCE (4-STAGE PHOTO GALLERY) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div
            data-gsap="section-header"
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
                <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
                From Estate Harvest to Baled Dispatch
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E] leading-tight">
                How We Source, Season &amp; Prepare Our Coconut Materials.
              </h2>
            </div>

            <Link
              to="/process"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#10281E]/20 text-[#10281E] text-sm font-semibold hover:bg-[#10281E]/5 transition-colors self-start md:self-auto"
            >
              <span>Explore Our Full Process</span>
              <MatIcon className="!w-4 !h-4 !text-[17px]">arrow_forward</MatIcon>
            </Link>
          </div>

          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          >
            {homeProcessGallery.map((step) => (
              <div
                key={step.stepNumber}
                data-gsap-card
                className="group rounded-2xl bg-white border border-[#10281E]/10 overflow-hidden warm-card-shadow flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#10281E]">
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/85 via-[#0D2118]/25 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#D49A45] text-[#0D2118] text-xs font-bold tracking-wider">
                      STEP {step.stepNumber}
                    </span>
                  </div>
                  <div className="absolute bottom-4 inset-x-5 text-white">
                    <h3 className="text-xl sm:text-2xl font-display font-semibold">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#EFE8DC]/85 mt-1">
                      {step.subtitle}
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <p className="text-sm text-[#485E50] leading-relaxed">
                    {step.description}
                  </p>
                  <ul className="space-y-1.5 pt-2 border-t border-[#10281E]/8">
                    {step.highlights.slice(0, 2).map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs text-[#1C2A21]/85"
                      >
                        <MatIcon className="!w-4 !h-4 !text-[15px] text-[#8C5828] mt-0.5 shrink-0">
                          check_circle
                        </MatIcon>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: BUYER PERSPECTIVES & KURUNEGALA LOCATION MAP */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#EFE8DC]/50 border-t border-[#10281E]/10">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Interactive Buyer Feedback Showcase */}
          <div
            data-gsap="reveal"
            className="rounded-3xl bg-[#10281E] text-[#F9F6F0] p-7 sm:p-10 lg:p-12 border border-white/10 shadow-md"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D49A45]">
                  <MatIcon className="!w-4 !h-4 !text-[15px]">verified_user</MatIcon>
                  Trade &amp; Buyer Perspectives
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white leading-tight">
                  Trusted by Agricultural Processors, Nurseries &amp; Trade Buyers.
                </h2>
                <p className="text-xs sm:text-sm text-[#EFE8DC]/80 leading-relaxed">
                  What commercial buyers value when sourcing coconut husk and coir
                  materials from our Kurunegala operations.
                </p>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevTestimonial}
                    aria-label="Previous buyer perspective"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[18px]">west</MatIcon>
                  </button>
                  <button
                    type="button"
                    onClick={nextTestimonial}
                    aria-label="Next buyer perspective"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[18px]">east</MatIcon>
                  </button>
                  <span className="ml-2 text-xs text-[#D49A45] font-medium">
                    0{activeTestimonial + 1} / 0{testimonials.length}
                  </span>
                </div>
              </div>

              <div
                ref={testimonialCardRef}
                className="lg:col-span-8 rounded-2xl bg-white/8 border border-white/12 p-6 sm:p-8 space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D49A45]/20 text-[#F3C37A] text-xs font-semibold">
                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">format_quote</MatIcon>
                  <span>{currentTestimonial.category}</span>
                </div>

                <blockquote className="text-base sm:text-lg lg:text-xl font-display text-white leading-relaxed">
                  “{currentTestimonial.quote}”
                </blockquote>

                <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-3.5">
                    {currentTestimonial.image && (
                      <img
                        src={currentTestimonial.image}
                        alt={currentTestimonial.imageAlt}
                        className="w-12 h-12 rounded-xl object-cover border border-[#D49A45]/40 shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-[#D49A45]">
                        {currentTestimonial.role}
                      </p>
                      <p className="text-[#EFE8DC]/75">{currentTestimonial.location}</p>
                    </div>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#D49A45] transition-colors"
                  >
                    <span>Start a Supply Discussion</span>
                    <MatIcon className="!w-3.5 !h-3.5 !text-[15px]">
                      arrow_forward
                    </MatIcon>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* LIVE YARD & DISPATCH UPDATES (PUBLISHED VIA ADMIN CONSOLE) */}
          {firebase.publishedUpdates.length > 0 && (
            <div data-gsap="reveal" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
                    <span className="w-2 h-2 rounded-full bg-[#1E8E5A] animate-pulse" />
                    Live Yard &amp; Dispatch Bulletin
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                    Recent Supply &amp; Harvest Notices from Dambadeniya.
                  </h2>
                </div>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10281E] hover:text-[#8C5828] transition-colors"
                >
                  <span>Reserve Current Stock</span>
                  <MatIcon className="!w-4 !h-4 !text-[16px]">arrow_forward</MatIcon>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {firebase.publishedUpdates.slice(0, 3).map((notice) => (
                  <article
                    key={notice.id}
                    className="rounded-2xl bg-white border border-[#10281E]/12 overflow-hidden warm-card-shadow flex flex-col justify-between"
                  >
                    <div>
                      {notice.image && (
                        <div className="aspect-[16/9] bg-[#10281E] overflow-hidden border-b border-[#10281E]/10">
                          <img
                            src={notice.image}
                            alt={notice.imageAlt || notice.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EFE8] text-[#10281E] text-[11px] font-semibold">
                          <MatIcon className="!w-3.5 !h-3.5 !text-[13px] text-[#1E8E5A]">
                            campaign
                          </MatIcon>
                          {notice.category}
                        </span>
                        <h3 className="text-lg font-display font-semibold text-[#10281E]">
                          {notice.title}
                        </h3>
                        <p className="text-sm text-[#485E50] leading-relaxed">
                          {notice.summary}
                        </p>
                      </div>
                    </div>
                    {notice.availabilityNote && (
                      <div className="px-6 pb-6">
                        <div className="pt-3 border-t border-[#10281E]/8 flex items-center gap-2 text-xs font-semibold text-[#8C5828]">
                          <MatIcon className="!w-4 !h-4 !text-[15px]">
                            local_shipping
                          </MatIcon>
                          <span>{notice.availabilityNote}</span>
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Location Map Showcase */}
          <div data-gsap="reveal" className="space-y-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
                <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
                Our Facility &amp; Sourcing Hub
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E]">
                Located in Dambadeniya, Kurunegala.
              </h2>
            </div>

            <LocationMapSection />
          </div>
        </div>
      </section>

      {/* SECTION 7: BOTTOM QUOTATION CTA BANNER */}
      <ContactCtaBanner />
    </main>
  );
};
