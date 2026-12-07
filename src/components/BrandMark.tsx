import React from 'react';

interface BrandMarkProps {
  light?: boolean;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandMarkProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

export const BrandMark: React.FC<BrandMarkProps> = ({
  light = false,
  showSubtitle = false,
  size = 'md',
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <img
        src="/assets/logo/sanduwara-logo.png"
        alt="Sanduwara Lanka Pvt Ltd"
        referrerPolicy="no-referrer"
        className={`${SIZE_CLASSES[size]} rounded-full object-contain shrink-0 shadow-xs`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display ${
            size === 'lg' ? 'text-xl' : 'text-lg'
          } font-semibold tracking-tight ${
            light ? 'text-white' : 'text-[#142419]'
          }`}
        >
          Sanduwara Lanka
        </span>
        {showSubtitle && (
          <span
            className={`text-[11px] font-medium mt-1 tracking-wide ${
              light ? 'text-[#9EC496]' : 'text-[#526157]'
            }`}
          >
            Pvt Ltd · Natural World
          </span>
        )}
      </div>
    </div>
  );
};
