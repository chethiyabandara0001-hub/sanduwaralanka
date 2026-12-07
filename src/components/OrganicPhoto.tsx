import React from 'react';
import { MatIcon } from './MatIcon';
import { SITE_IMAGES } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';

interface OrganicPhotoProps {
  variant?: 'husks' | 'fibre' | 'pith' | 'chips' | 'yard' | 'bales' | 'plantation';
  badge?: string;
  caption?: string;
  aspectClass?: string;
}

export const OrganicPhoto: React.FC<OrganicPhotoProps> = ({
  variant = 'husks',
  badge = '',
  caption = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const firebase = useFirebase();

  const getImageSrc = (): string => {
    const imgs = firebase.liveSiteImages;
    switch (variant) {
      case 'husks':
        return imgs.heroHusks;
      case 'fibre':
        return imgs.coirFibre;
      case 'pith':
        return imgs.preparationYard;
      case 'chips':
        return imgs.huskChips;
      case 'yard':
        return imgs.preparationYard;
      case 'bales':
        return imgs.supplyBales;
      case 'plantation':
        return imgs.plantationBanner;
      default:
        return SITE_IMAGES.heroHusks;
    }
  };

  const getAltText = (): string => {
    switch (variant) {
      case 'husks':
        return 'Matured brown raw coconut husks stacked in Kurunegala, Sri Lanka';
      case 'fibre':
        return 'Golden brown extracted coir fibre bundles sun-drying';
      case 'pith':
        return 'Natural coco pith and coconut peat growing medium';
      case 'chips':
        return 'Cut coconut husk chips for orchid and horticultural substrate';
      case 'yard':
        return 'Coconut raw material preparation and sun-drying yard in Dambadeniya';
      case 'bales':
        return 'Compressed coir fibre bales and bulk supply ready for dispatch';
      case 'plantation':
        return 'Lush coconut plantation in Kurunegala, Sri Lanka';
      default:
        return 'Sanduwara Lanka coconut raw materials';
    }
  };

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl border border-[#10281E]/12 bg-[#10281E] warm-card-shadow ${aspectClass}`}
    >
      <img
        src={getImageSrc()}
        alt={getAltText()}
        loading="lazy"
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Warm natural vignette overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2118]/75 via-[#0D2118]/15 to-transparent" />

      {badge && (
        <div className="absolute top-3.5 left-3.5 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] bg-[#10281E]/90 text-[#F9F6F0] border border-[#D49A45]/40 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D49A45]" />
            {badge}
          </span>
        </div>
      )}

      {caption && (
        <figcaption className="absolute bottom-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2 text-xs text-[#F9F6F0]/95 font-medium">
          <span className="truncate">{caption}</span>
          <MatIcon className="!w-4 !h-4 !text-[15px] text-[#D49A45] shrink-0">
            eco
          </MatIcon>
        </figcaption>
      )}
    </figure>
  );
};
