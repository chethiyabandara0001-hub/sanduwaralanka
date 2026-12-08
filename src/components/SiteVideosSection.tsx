import React from 'react';
import { useFirebase } from '../hooks/useFirebase';
import { VideoPlayer } from './VideoPlayer';

interface SiteVideosSectionProps {
  compact?: boolean;
  startIndex?: number;
  twoColumn?: boolean;
}

export const SiteVideosSection: React.FC<SiteVideosSectionProps> = ({
  compact = false,
  startIndex = 0,
  twoColumn = true,
}) => {
  const { publishedVideos } = useFirebase();

  const displayVideos = startIndex > 0 ? publishedVideos.slice(startIndex) : publishedVideos;

  if (!displayVideos || displayVideos.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="operations-videos-heading"
      className={`${compact ? 'py-12 sm:py-16' : 'py-14 sm:py-16 lg:py-24'} bg-[#F7F9F4] border-y border-[#225D2B]/10`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#225D2B]">
              <span className="w-6 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
              <span>Yard &amp; Processing Footage</span>
            </div>
            <h2
              id="operations-videos-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#142419] leading-[1.15]"
            >
              Inside Our Dambadeniya Yard
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#526157] max-w-md leading-relaxed">
            Real footage from our coconut husk sorting, sun-curing, chip cutting, and
            commercial baling operations in Kurunegala, Sri Lanka.
          </p>
        </div>

        <div
          className={`grid gap-6 ${
            twoColumn
              ? displayVideos.length === 1
                ? 'grid-cols-1 max-w-3xl mx-auto'
                : 'grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto'
              : displayVideos.length === 1
                ? 'grid-cols-1 max-w-4xl mx-auto'
                : displayVideos.length === 2
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {displayVideos.map((video) => (
            <article
              key={video.id}
              className="rounded-2xl bg-white border border-[#225D2B]/12 overflow-hidden soft-card-shadow flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-[#0F2114] overflow-hidden">
                <VideoPlayer
                  driveFileId={video.driveFileId}
                  embedUrl={video.embedUrl}
                  title={video.title}
                  className="w-full h-full"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <span className="inline-block text-[11px] font-semibold text-[#225D2B] bg-[#E5EFE8] px-2.5 py-0.5 rounded-md">
                    {video.category}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#142419] leading-snug">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-1.5 text-xs text-[#526157] leading-relaxed">
                      {video.description}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
