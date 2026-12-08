import React from 'react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../hooks/useFirebase';
import { MatIcon } from './MatIcon';

const GALLERY_SLOT_INDICES = [0, 1, 2] as const;

export const HorizontalVideoGallery: React.FC = () => {
  const { publishedVideos, videosReady, isAdmin } = useFirebase();

  const topThreeVideos = publishedVideos.slice(0, 3);

  return (
    <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#225D2B]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
              <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
              <span>Yard &amp; Material Videos</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] leading-tight">
              Inside Our Supply &amp; Processing
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#225D2B] hover:text-[#194720] transition-colors whitespace-nowrap"
              >
                <MatIcon className="!w-4 !h-4 !text-[16px]">video_call</MatIcon>
                <span>Manage Drive Videos →</span>
              </Link>
            ) : (
              <Link
                to="/process"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#225D2B] hover:text-[#194720] transition-colors whitespace-nowrap"
              >
                <span>View Full Process →</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Wide 3-Column Horizontal Video Gallery connected live to Firebase -> Google Drive */}
      <div className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          {GALLERY_SLOT_INDICES.map((slotIdx) => {
            const video = topThreeVideos[slotIdx];

            if (!videosReady) {
              return (
                <div
                  key={`video-skeleton-${slotIdx}`}
                  className="rounded-2xl overflow-hidden bg-[#F2F5EE] border border-[#225D2B]/10 soft-card-shadow animate-pulse aspect-video"
                  aria-hidden="true"
                />
              );
            }

            if (video) {
              return (
                <article
                  key={video.id}
                  className="group relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl bg-[#0F2114] border border-[#225D2B]/15 overflow-hidden soft-card-shadow"
                >
                  <iframe
                    src={video.embedUrl}
                    title={video.title}
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0 object-contain"
                  />
                </article>
              );
            }

            return (
              <div
                key={`video-slot-${slotIdx}`}
                className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl bg-[#10281E] border border-[#225D2B]/25 text-white/90 flex flex-col items-center justify-center p-5 text-center overflow-hidden soft-card-shadow"
              >
                <span className="w-12 h-12 rounded-full bg-white/12 border border-white/20 flex items-center justify-center mb-3">
                  <MatIcon className="!w-6 !h-6 !text-[24px] text-[#9AE6A0]">
                    play_arrow
                  </MatIcon>
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AE6A0]">
                  Video 0{slotIdx + 1}
                </span>
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#9AE6A0] transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[15px]">add_to_drive</MatIcon>
                    <span>Upload via Admin Panel →</span>
                  </Link>
                ) : (
                  <p className="mt-1 text-xs text-white/75">
                    Dambadeniya Yard Showcase
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
