import React from 'react';

interface BrandMarkProps {
  light?: boolean;
  mobileLight?: boolean;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandMarkProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-10 h-10 sm:w-11 sm:h-11',
  lg: 'w-14 h-14',
};

export const BrandMark: React.FC<BrandMarkProps> = ({
  light = false,
  mobileLight = false,
  showSubtitle = false,
  size = 'md',
  className = '',
}) => {
  const titleColorClass = light
    ? 'text-white'
    : mobileLight
      ? 'text-white lg:text-[#142419] drop-shadow-xs lg:drop-shadow-none'
      : 'text-[#142419]';

  const subtitleColorClass = light
    ? 'text-[#9EC496]'
    : mobileLight
      ? 'text-white/80 lg:text-[#526157]'
      : 'text-[#526157]';

  return (
    <div
      className={`inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <img
        src="/assets/logo/sanduwara-logo.png"
        alt="Sanduwara Lanka Pvt Ltd"
        referrerPolicy="no-referrer"
        className={`${SIZE_CLASSES[size]} rounded-full object-contain shrink-0 shadow-xs ring-1 ring-white/25 lg:ring-0`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display ${
            size === 'lg' ? 'text-xl' : 'text-[17px] sm:text-lg'
          } font-semibold tracking-tight ${titleColorClass}`}
        >
          Sanduwara Lanka
        </span>
        {showSubtitle && (
          <span
            className={`text-[11px] font-medium mt-1 tracking-wide ${subtitleColorClass}`}
          >
            Pvt Ltd · Natural World
          </span>
        )}
      </div>
    </div>
  );
};
