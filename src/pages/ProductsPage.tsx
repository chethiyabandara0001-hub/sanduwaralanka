import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MATERIALS } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useSeo } from '../hooks/useSeo';
import { animateFilterTransition } from '../services/gsap-motion';
import { OrganicPhoto } from '../components/OrganicPhoto';
import { ContactCtaBanner } from '../components/ContactCtaBanner';

export const ProductsPage: React.FC = () => {
  useSeo({
    title: 'Our Products | Sanduwara Lanka Coconut Raw Materials',
    description:
      'Explore Sri Lankan coconut husks and coconut husk chips collected and supplied by Sanduwara Lanka.',
    canonicalPath: '/products',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const listRef = useRef<HTMLDivElement | null>(null);
  const { liveCatalogMaterials, materialsReady } = useFirebase();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    window.requestAnimationFrame(() => animateFilterTransition(listRef.current));
  };

  const materials =
    liveCatalogMaterials.length > 0 ? liveCatalogMaterials : MATERIALS;

  const categories = useMemo(() => {
    const unique = new Set<string>(['All']);
    for (const item of materials) {
      if (item.filterCategory) unique.add(item.filterCategory);
    }
    return Array.from(unique);
  }, [materials]);

  const filteredMaterials = useMemo(() => {
    if (selectedCategory === 'All') return materials;
    return materials.filter((item) => item.filterCategory === selectedCategory);
  }, [materials, selectedCategory]);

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
            <span>Our Materials</span>
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
          </div>

          <h1
            data-gsap="hero-title"
            className="font-display text-3xl sm:text-5xl font-semibold text-white lg:text-[#142419] leading-[1.12] tracking-tight"
          >
            Discover Our{' '}
            <em className="italic text-[#88E290] lg:text-[#225D2B] font-medium">Natural</em>{' '}
            Material Range
          </h1>

          <p
            data-gsap="hero-subtitle"
            className="mt-4 text-xs sm:text-sm text-white/85 lg:text-[#526157] max-w-xl mx-auto leading-relaxed"
          >
            Coconut husks and sun-cured cut husk chips collected and prepared
            for commercial buyers across Sri Lanka and beyond.
          </p>

          {/* Category Filter */}
          <div
            data-gsap="hero-actions"
            className="mt-7 lg:mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#225D2B] text-white shadow-xs border border-white/20 lg:border-0'
                      : 'bg-white/10 text-white/90 border border-white/20 hover:bg-white/20 lg:bg-white lg:text-[#526157] lg:border-slate-200 lg:hover:border-[#225D2B]/40 lg:hover:text-[#142419]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Materials Showcase */}
      <section className="py-16 lg:py-24 bg-white">
        <div
          ref={listRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 lg:space-y-24"
        >
          {filteredMaterials.map((item, idx) => {
            const isEven = idx % 2 === 0;
            const numberLabel = String(idx + 1).padStart(2, '0');
            return (
              <article
                key={item.slug}
                id={item.slug}
                data-filter-item
                data-gsap="split-row"
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center scroll-mt-24"
              >
                <div
                  data-gsap-col={isEven ? 'left' : 'right'}
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <OrganicPhoto
                    src={materialsReady ? item.image : ''}
                    alt={item.imageAlt}
                    variant={item.photoVariant}
                    aspectClass="aspect-[4/3]"
                  />
                </div>

                <div
                  data-gsap-col={isEven ? 'right' : 'left'}
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#225D2B] mb-2">
                    <span>{numberLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] tracking-tight">
                    {item.name}
                  </h2>

                  <p className="mt-3 text-xs sm:text-sm text-[#526157] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
                    <div>
                      <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#142419] mb-2.5">
                        Key Characteristics
                      </h3>
                      <ul className="space-y-1.5 text-xs text-[#526157]">
                        {item.keyCharacteristics.map((char) => (
                          <li key={char} className="flex items-start gap-2">
                            <span
                              className="text-[#225D2B] font-bold"
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <span>{char}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-[#142419] mb-2.5">
                        Common Applications
                      </h3>
                      <ul className="space-y-1.5 text-xs text-[#526157]">
                        {item.commonApplications.map((app) => (
                          <li key={app} className="flex items-start gap-2">
                            <span
                              className="text-[#225D2B] font-bold"
                              aria-hidden="true"
                            >
                              •
                            </span>
                            <span>{app}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 p-4 rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-bold text-[#142419] block">
                        Supply Format
                      </span>
                      <span className="text-[#526157]">{item.supplyFormat}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[#142419] block">
                        Order Volumes
                      </span>
                      <span className="text-[#526157]">{item.MOQ}</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/contact?material=${encodeURIComponent(item.name)}`}
                      className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-xs"
                    >
                      <span>Request Quotation for {item.name}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ContactCtaBanner />
    </div>
  );
};
