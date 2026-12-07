import React from 'react';
import { Link } from 'react-router';
import { useFirebase } from '../hooks/useFirebase';

interface ContactCtaBannerProps {
  title?: string;
  subtitle?: string;
}

export const ContactCtaBanner: React.FC<ContactCtaBannerProps> = ({
  title,
  subtitle,
}) => {
  const { liveSiteImages } = useFirebase();
  const bgLeft = liveSiteImages.plantationBanner;
  const bgRight = liveSiteImages.heroHusks;

  return (
    <section className="relative overflow-hidden bg-[#15341B] text-white">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Dark Botanical Copy Zone */}
        <div className="lg:col-span-8 relative overflow-hidden">
          {bgLeft ? (
            <img
              src={bgLeft}
              alt="Sri Lankan coconut palm canopy"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
            />
          ) : null}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#132E18]/95 via-[#17391E]/85 to-[#1B4223]/80"
            aria-hidden="true"
          />

          <div
            data-gsap="reveal"
            className="relative z-10 max-w-4xl ml-auto px-4 sm:px-8 lg:px-14 py-14 lg:py-16"
          >
            {title ? (
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white leading-[1.15] tracking-tight">
                {title}
              </h2>
            ) : (
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white leading-[1.15] tracking-tight">
                Let&apos;s Source Something{' '}
                <em className="italic text-[#88B87E] font-medium">Better</em>{' '}
                Together
              </h2>
            )}

            <p className="mt-3 text-xs sm:text-sm text-white/80 leading-relaxed max-w-lg">
              {subtitle ||
                'Get in touch for product availability, bulk quantities, and a tailored quotation.'}
            </p>

            <div className="mt-7">
              <Link
                to="/contact"
                className="bg-white hover:bg-[#F2F5EE] text-[#142419] text-xs font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors shadow-sm"
              >
                <span>Contact Us</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Full-Height Natural Texture Crop */}
        <div
          data-gsap="parallax-frame"
          className="hidden lg:block lg:col-span-4 relative min-h-[240px] overflow-hidden bg-[#132E18]"
        >
          {bgRight ? (
            <img
              data-gsap-image
              src={bgRight}
              alt="Natural Sri Lankan coconut husks under sunlit palms"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div
              className="w-full h-full animate-pulse bg-[#18381E]"
              aria-hidden="true"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#132E18]/40 via-transparent to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
};
