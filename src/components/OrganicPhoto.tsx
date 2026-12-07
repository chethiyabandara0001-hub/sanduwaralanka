import React from 'react';

interface OrganicPhotoProps {
  src?: string;
  alt: string;
  variant?: 'husks' | 'pith' | 'chips' | 'yard' | 'bales';
  size?: 'sm' | 'md' | 'lg';
  aspectClass?: string;
  showBacking?: boolean;
  className?: string;
}

export const OrganicPhoto: React.FC<OrganicPhotoProps> = ({
  src,
  alt,
  size = 'md',
  aspectClass,
  className = '',
}) => {
  const finalSrc = src ? src.trim() : '';

  const defaultAspect =
    size === 'sm'
      ? 'aspect-[16/10]'
      : size === 'lg'
        ? 'aspect-[16/10]'
        : 'aspect-[4/3]';

  const resolvedAspect = aspectClass || defaultAspect;

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-[#E8EFE4] ${resolvedAspect} soft-card-shadow ${className}`}
    >
      {finalSrc ? (
        <img
          src={finalSrc}
          alt={alt}
          loading="eager"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full animate-pulse bg-[#E2EBDD]"
          aria-hidden="true"
        />
      )}
    </div>
  );
};
