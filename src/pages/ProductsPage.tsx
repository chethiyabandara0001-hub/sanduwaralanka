import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import {
  BUSINESS_INFO,
  SITE_IMAGES,
  type MaterialFilterCategory,
  type MaterialItem,
} from '../lib/catalog';
import { MATERIAL_STOCK_OPTIONS } from '../lib/admin';
import type { MaterialStockStatus } from '../types';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { animateFilterTransition } from '../services/gsap-motion';

const FILTER_CATEGORIES: MaterialFilterCategory[] = [
  'All',
  'Coconut Husk & Fibre',
  'Peat & Pith',
  'Chips & Mulch',
  'Custom Supply',
];

export const ProductsPage: React.FC = () => {
  useDocumentTitle('Products & Materials | Sanduwara Lanka (PVT) LTD');
  const pageRef = useGsapPage<HTMLElement>();
  const productListRef = useRef<HTMLDivElement | null>(null);
  const firebase = useFirebase();

  const [selectedCategory, setSelectedCategory] =
    useState<MaterialFilterCategory>('All');

  const bannerCopy = useMemo(() => {
    const parts = firebase.getSectionSlotParts('products_hero_banner', [
      'Product & Material Catalog',
      'Coconut Husk, Coir & Plantation Raw Materials.',
      'Explore our core supply categories below. Every material is sourced from the Kurunegala coconut belt and prepared to practical trade standards for commercial, agricultural, and industrial buyers.',
    ]);
    return {
      eyebrow: parts[0],
      headline: parts[1],
      description: parts[2],
    };
  }, [firebase]);

  const filteredMaterials = useMemo<MaterialItem[]>(() => {
    const allItems = firebase.liveCatalogMaterials;
    if (selectedCategory === 'All') {
      return allItems;
    }
    return allItems.filter((item) => item.filterCategory === selectedCategory);
  }, [firebase.liveCatalogMaterials, selectedCategory]);

  const selectCategory = (category: MaterialFilterCategory) => {
    setSelectedCategory(category);
    window.setTimeout(() => {
      animateFilterTransition(productListRef.current);
    }, 20);
  };

  const getMaterialStatus = (slug: string): MaterialStockStatus => {
    const match = firebase.publishedMaterials.find((item) => item.slug === slug);
    return match?.availabilityStatus || 'in-stock';
  };

  const getMaterialSupplyFormat = (item: MaterialItem): string => {
    const match = firebase.publishedMaterials.find((m) => m.slug === item.slug);
    return match?.supplyFormat || item.supplyFormat;
  };

  const getMaterialMoq = (item: MaterialItem): string => {
    const match = firebase.publishedMaterials.find((m) => m.slug === item.slug);
    return match?.moq || item.MOQ;
  };

  const getMaterialLeadTimeNote = (slug: string): string => {
    const match = firebase.publishedMaterials.find((m) => m.slug === slug);
    return match?.leadTimeNote || '';
  };

  const getStockLabel = (status: MaterialStockStatus): string => {
    return (
      MATERIAL_STOCK_OPTIONS.find((opt) => opt.value === status)?.label ||
      'Available for Dispatch'
    );
  };

  const getStockBadgeClass = (status: MaterialStockStatus): string => {
    return (
      MATERIAL_STOCK_OPTIONS.find((opt) => opt.value === status)?.badgeClass ||
      'bg-[#E5EFE8] text-[#10281E] border-[#10281E]/20'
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

  const buildDirectWhatsAppUrl = (productName: string): string => {
    const message = `Hello ${BUSINESS_INFO.companyName}, I would like to inquire about specifications, pricing, and availability for: ${productName}.`;
    return `https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}?text=${encodeURIComponent(
      message
    )}`;
  };

  return (
    <main ref={pageRef} className="pt-20 sm:pt-24">
      {/* PAGE HEADER BANNER */}
      <section className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#10281E] text-[#F9F6F0] overflow-hidden border-b border-white/10">
        <div
          className={`absolute inset-0 opacity-25 transition-opacity duration-500 ${
            firebase.siteImagesReady ? 'opacity-25' : 'opacity-0'
          }`}
        >
          <img
            src={firebase.getSectionSlotImage(
              'products_hero_banner',
              SITE_IMAGES.coirFibre
            )}
            alt={firebase.getSectionSlotAlt(
              'products_hero_banner',
              'Golden coir fibre texture background'
            )}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1C14] via-[#10281E]/90 to-[#10281E]/75" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4">
            <span
              data-gsap="hero-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D49A45]/40 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]"
            >
              <MatIcon className="!w-4 !h-4 !text-[15px]">inventory_2</MatIcon>
              <span>{bannerCopy.eyebrow}</span>
            </span>

            <h1
              data-gsap="hero-title"
              className="text-3xl sm:text-5xl font-display font-semibold text-white leading-tight"
            >
              {bannerCopy.headline}
            </h1>

            <p
              data-gsap="hero-subtitle"
              className="text-base sm:text-lg text-[#EFE8DC]/85 leading-relaxed"
            >
              {bannerCopy.description}
            </p>
          </div>
        </div>
      </section>

      {/* STICKY CATEGORY FILTER BAR */}
      <section className="sticky top-16 sm:top-18 z-30 bg-[#F9F6F0]/95 backdrop-blur-md border-b border-[#10281E]/10 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar"
            role="tablist"
            aria-label="Filter materials by category"
          >
            {FILTER_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                onClick={() => selectCategory(category)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                    : 'bg-[#EFE8DC]/80 text-[#1C2A21]/80 hover:bg-[#10281E]/10 hover:text-[#10281E]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-[#485E50]">
            <span>Showing {filteredMaterials.length} supply categories</span>
          </div>
        </div>
      </section>

      {/* DETAILED PRODUCT CARDS */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div
          ref={productListRef}
          className={`max-w-7xl mx-auto space-y-12 transition-opacity duration-300 ${
            firebase.materialsReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {filteredMaterials.map((item, idx) => {
            const liveStatus = getMaterialStatus(item.slug);
            const liveSupplyFormat = getMaterialSupplyFormat(item);
            const liveMoq = getMaterialMoq(item);
            const liveNote = getMaterialLeadTimeNote(item.slug);

            return (
              <article
                key={item.id}
                id={item.slug}
                data-filter-item
                className="scroll-mt-36 rounded-3xl bg-white border border-[#10281E]/12 overflow-hidden warm-card-shadow"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Image Column (Alternating order on desktop) */}
                  <div
                    className={`lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] bg-[#10281E] overflow-hidden ${
                      idx % 2 === 1 ? 'lg:order-2' : ''
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/75 via-transparent to-transparent" />

                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#10281E]/90 text-[#F9F6F0] border border-[#D49A45]/40 backdrop-blur-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D49A45]" />
                        {item.highlightBadge}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#F9F6F0]/90">
                      <span>Origin: Dambadeniya, Kurunegala</span>
                      <span className="uppercase tracking-wider text-[#D49A45] font-semibold">
                        Sri Lanka
                      </span>
                    </div>
                  </div>

                  {/* Specifications & Details Column */}
                  <div
                    className={`lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between space-y-6 ${
                      idx % 2 === 1 ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                            {item.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStockBadgeClass(
                              liveStatus
                            )}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${getStockDotClass(
                                liveStatus
                              )}`}
                            />
                            {getStockLabel(liveStatus)}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-md bg-[#EFE8DC] text-[#10281E] text-xs font-medium">
                          {item.filterCategory}
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                        {item.name}
                      </h2>

                      <p className="text-sm sm:text-base text-[#485E50] leading-relaxed">
                        {item.description}
                      </p>

                      {liveNote && (
                        <div className="rounded-xl bg-[#E5EFE8]/60 border border-[#10281E]/12 px-4 py-2.5 flex items-center gap-2 text-xs text-[#10281E]">
                          <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A] shrink-0">
                            info
                          </MatIcon>
                          <span>
                            <strong>Yard Dispatch Note:</strong> {liveNote}
                          </span>
                        </div>
                      )}

                      {/* Two-Column Characteristics & Applications */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#10281E] flex items-center gap-1.5">
                            <MatIcon className="!w-4 !h-4 !text-[16px] text-[#8C5828]">
                              verified
                            </MatIcon>
                            <span>Key Characteristics</span>
                          </h3>
                          <ul className="space-y-2">
                            {item.keyCharacteristics.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2 text-xs sm:text-sm text-[#1C2A21]/85"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#8C5828] mt-1.5 shrink-0" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#10281E] flex items-center gap-1.5">
                            <MatIcon className="!w-4 !h-4 !text-[16px] text-[#8C5828]">
                              layers
                            </MatIcon>
                            <span>Common Applications</span>
                          </h3>
                          <ul className="space-y-2">
                            {item.commonApplications.map((app) => (
                              <li
                                key={app}
                                className="flex items-start gap-2 text-xs sm:text-sm text-[#1C2A21]/85"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#10281E] mt-1.5 shrink-0" />
                                <span>{app}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Supply Format & Inquiry Actions */}
                    <div className="pt-5 border-t border-[#10281E]/10 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 text-xs">
                        <div>
                          <span className="text-[#485E50] block font-medium">
                            Packing &amp; Supply Format:
                          </span>
                          <span className="text-[#10281E] font-semibold">
                            {liveSupplyFormat}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#485E50] block font-medium">
                            Order Volume / MOQ:
                          </span>
                          <span className="text-[#10281E] font-semibold">{liveMoq}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/contact?product=${encodeURIComponent(item.name)}`}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs sm:text-sm font-semibold transition-colors"
                        >
                          <MatIcon className="!w-4 !h-4 !text-[17px]">
                            request_quote
                          </MatIcon>
                          <span>Inquire About {item.name}</span>
                        </Link>

                        <a
                          href={buildDirectWhatsAppUrl(item.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#10281E]/20 hover:bg-[#10281E]/5 text-[#10281E] text-xs sm:text-sm font-semibold transition-colors"
                        >
                          <MatIcon className="!w-4 !h-4 !text-[17px] text-[#1E8E5A]">
                            chat
                          </MatIcon>
                          <span>Ask on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* LIVE YARD & DISPATCH UPDATES (IF PUBLISHED BY ADMIN) */}
      {firebase.publishedUpdates.length > 0 && (
        <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto rounded-3xl bg-white border border-[#10281E]/12 p-6 sm:p-9 warm-card-shadow space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                  <span className="w-2 h-2 rounded-full bg-[#1E8E5A] animate-pulse" />
                  Live Yard &amp; Dispatch Updates
                </span>
                <h2 className="text-xl sm:text-2xl font-display font-semibold text-[#10281E] mt-1">
                  Current Stock &amp; Harvest Bulletins
                </h2>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10281E] hover:text-[#8C5828]"
              >
                <span>Inquire on Active Lots</span>
                <MatIcon className="!w-4 !h-4 !text-[15px]">arrow_forward</MatIcon>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {firebase.publishedUpdates.map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/10 overflow-hidden flex flex-col justify-between"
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
                    <div className="p-5 space-y-2.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E5EFE8] text-[#10281E] text-[11px] font-semibold">
                        {notice.category}
                      </span>
                      <h3 className="text-base font-display font-semibold text-[#10281E]">
                        {notice.title}
                      </h3>
                      <p className="text-xs text-[#485E50] leading-relaxed">
                        {notice.summary}
                      </p>
                    </div>
                  </div>
                  {notice.availabilityNote && (
                    <div className="px-5 pb-5">
                      <p className="text-xs font-semibold text-[#8C5828] pt-2 border-t border-[#10281E]/8">
                        {notice.availabilityNote}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* B2B SUPPLY CLARITY BAND */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#EFE8DC]/70 border-y border-[#10281E]/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white p-6 border border-[#10281E]/10 space-y-2">
            <div className="flex items-center gap-2 text-[#10281E] font-display font-semibold">
              <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">tune</MatIcon>
              <h3>Custom Grading &amp; Moisture</h3>
            </div>
            <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
              Need a specific husk chip cut size, low-dust screening, or sun-drying
              moisture window? Share your target parameters when requesting a quote.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 border border-[#10281E]/10 space-y-2">
            <div className="flex items-center gap-2 text-[#10281E] font-display font-semibold">
              <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                local_shipping
              </MatIcon>
              <h3>Lorry &amp; Container Loading</h3>
            </div>
            <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
              We coordinate direct yard loading in Dambadeniya, Kurunegala or delivery to
              Colombo port consolidators and regional processing facilities.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 border border-[#10281E]/10 space-y-2">
            <div className="flex items-center gap-2 text-[#10281E] font-display font-semibold">
              <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">event_repeat</MatIcon>
              <h3>Recurring Supply Schedules</h3>
            </div>
            <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
              For fibre mills, commercial nurseries, and exporters requiring regular
              monthly intake, we plan yard allocations around your production calendar.
            </p>
          </div>
        </div>
      </section>

      <ContactCtaBanner
        heading="Need Custom Grading, Bulk Volumes, or Current Yard Pricing?"
        subheading="Send us your material specifications and required quantities for a prompt quotation from our Kurunegala team."
      />
    </main>
  );
};
