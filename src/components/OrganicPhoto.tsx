import React from 'react';
import { SITE_IMAGES } from '../lib/catalog';

interface OrganicPhotoProps {
  src?: string;
  alt: string;
  variant?: 'husks' | 'fibre' | 'pith' | 'chips' | 'yard' | 'bales';
  size?: 'sm' | 'md' | 'lg';
  aspectClass?: string;
  showBacking?: boolean;
  className?: string;
}

export const OrganicPhoto: React.FC<OrganicPhotoProps> = ({
  src,
  alt,
  variant = 'husks',
  size = 'md',
  aspectClass,
  className = '',
}) => {
  const defaultSrc =
    variant === 'fibre'
      ? SITE_IMAGES.coirFibre
      : variant === 'chips'
        ? SITE_IMAGES.huskChips
        : variant === 'bales'
          ? SITE_IMAGES.supplyBales
          : variant === 'yard' || variant === 'pith'
            ? SITE_IMAGES.preparationYard
            : SITE_IMAGES.heroHusks;

  const finalSrc = src && src.trim().length > 0 ? src : defaultSrc;

  const defaultAspect =
    size === 'sm'
      ? 'aspect-[16/10]'
      : size === 'lg'
        ? 'aspect-[16/10]'
        : 'aspect-[4/3]';

  const resolvedAspect = aspectClass || defaultAspect;

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-[#F2F5EE] ${resolvedAspect} soft-card-shadow ${className}`}
    >
      <img
        src={finalSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
      />
    </div>
  );
};
