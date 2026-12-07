import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import { PROCESS_STEPS } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const ORDER_WORKFLOW = [
  {
    number: '1',
    title: 'Share Your Material & Volume Requirements',
    detail:
      'Let us know the material category, target moisture or grading expectations, packing format, and required quantity via our inquiry form or WhatsApp.',
  },
  {
    number: '2',
    title: 'Stock Verification & Quotation',
    detail:
      'Our Kurunegala team confirms current yard stock or preparation lead times and provides a clear quotation with loading options.',
  },
  {
    number: '3',
    title: 'Yard Preparation, Inspection & Dispatch',
    detail:
      'Materials are sorted, sun-cured, baled or bagged, and staged for lorry collection or transport delivery according to the agreed schedule.',
  },
] as const;

export const ProcessPage: React.FC = () => {
  useDocumentTitle('Sourcing & Process | Sanduwara Lanka (PVT) LTD');
  const pageRef = useGsapPage<HTMLElement>();
  const firebase = useFirebase();

  const processStages = useMemo(() => {
    const slotIds = [
      'process_stage_1',
      'process_stage_2',
      'process_stage_3',
      'process_stage_4',
    ];
    return PROCESS_STEPS.map((stage, idx) => {
      const slotId = slotIds[idx] || 'process_stage_1';
      const defaultBullets = stage.highlights.join('*');
      const parts = firebase.getSectionSlotParts(slotId, [
        stage.title,
        stage.subtitle,
        stage.description,
        defaultBullets,
      ]);
      const parsedHighlights = parts[3]
        .split('*')
        .map((b) => b.trim())
        .filter(Boolean);

      return {
        ...stage,
        slotId,
        title: parts[0],
        subtitle: parts[1],
        description: parts[2],
        highlights: parsedHighlights.length > 0 ? parsedHighlights : stage.highlights,
        image: firebase.getSectionSlotImage(slotId, stage.image),
        imageAlt: firebase.getSectionSlotAlt(slotId, stage.imageAlt),
      };
    });
  }, [firebase]);

  return (
    <main ref={pageRef} className="pt-20 sm:pt-24">
      {/* HEADER */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#10281E] text-[#F9F6F0] border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4">
            <span
              data-gsap="hero-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D49A45]/40 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]"
            >
              <MatIcon className="!w-4 !h-4 !text-[15px]">agriculture</MatIcon>
              <span>Sourcing, Handling &amp; Quality Workflow</span>
            </span>

            <h1
              data-gsap="hero-title"
              className="text-3xl sm:text-5xl font-display font-semibold text-white leading-tight"
            >
              From Kurunegala Coconut Estates to Graded, Ready-to-Load Supply.
            </h1>

            <p
              data-gsap="hero-subtitle"
              className="text-base sm:text-lg text-[#EFE8DC]/85 leading-relaxed"
            >
              Consistent coconut raw materials begin with disciplined yard handling. See
              how we source, season, separate, and pack coconut husks, coir fibre, coco
              pith, and husk chips in Dambadeniya.
            </p>
          </div>
        </div>
      </section>

      {/* 4 ALTERNATING STAGES */}
      <section className="py-16 sm:py-22 px-4 sm:px-6 lg:px-8">
        <div
          className={`max-w-7xl mx-auto space-y-12 sm:space-y-16 transition-opacity duration-500 ${
            firebase.siteImagesReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {processStages.map((stage, idx) => (
            <div
              key={stage.stepNumber}
              data-gsap="split-row"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-3xl bg-white border border-[#10281E]/10 p-6 sm:p-9 lg:p-10 warm-card-shadow"
            >
              {/* Image Side */}
              <div
                data-gsap-col="left"
                className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}
              >
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#10281E]">
                  <img
                    src={stage.image}
                    alt={stage.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/70 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#D49A45] text-[#0D2118] text-xs font-bold tracking-wider">
                    STAGE {stage.stepNumber}
                  </span>
                </div>
              </div>

              {/* Copy Side */}
              <div
                data-gsap-col="right"
                className={`lg:col-span-7 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                  Step {stage.stepNumber} of 04
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                  {stage.title}
                </h2>
                <p className="text-sm sm:text-base font-medium text-[#1C2A21]">
                  {stage.subtitle}
                </p>
                <p className="text-sm sm:text-base text-[#485E50] leading-relaxed">
                  {stage.description}
                </p>

                <div className="pt-3 border-t border-[#10281E]/10 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10281E]">
                    Operational Checkpoints
                  </h3>
                  <ul className="space-y-2">
                    {stage.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1C2A21]/90"
                      >
                        <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A] mt-0.5 shrink-0">
                          check_circle
                        </MatIcon>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3-STEP BUYER ORDERING WORKFLOW */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#EFE8DC]/70 border-y border-[#10281E]/10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div data-gsap="section-header" className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C5828]">
              <span className="w-2 h-2 rounded-full bg-[#8C5828]" />
              How to Order
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#10281E]">
              Simple 3-Step Quotation &amp; Dispatch Coordination.
            </h2>
          </div>

          <div
            data-gsap="stagger-grid"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {ORDER_WORKFLOW.map((step) => (
              <div
                key={step.number}
                data-gsap-card
                className="rounded-2xl bg-white border border-[#10281E]/10 p-6 sm:p-7 space-y-3 warm-card-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-[#10281E] text-[#D49A45] font-display font-bold text-base flex items-center justify-center">
                  0{step.number}
                </div>
                <h3 className="text-lg font-display font-semibold text-[#10281E]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-sm font-semibold transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[18px]">request_quote</MatIcon>
              <span>Start a Supply Inquiry</span>
            </Link>
          </div>
        </div>
      </section>

      <ContactCtaBanner />
    </main>
  );
};
