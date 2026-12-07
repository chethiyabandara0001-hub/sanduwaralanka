import React from 'react';

interface BrandMarkProps {
  theme?: 'dark' | 'light';
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  theme = 'light',
  compact = false,
}) => {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex items-center justify-center rounded-xl overflow-hidden border transition-transform duration-300 group-hover:scale-[1.03] shadow-sm ${
          theme === 'dark'
            ? 'border-[#D49A45]/45 bg-[#0A1E15]'
            : 'border-[#10281E]/15 bg-[#10281E]'
        } ${compact ? 'w-10 h-10' : 'w-11 h-11'}`}
      >
        <img
          src="/assets/logo/sanduwara-emblem.svg"
          alt="Sanduwara Lanka Emblem"
          width="44"
          height="44"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-col leading-tight">
        <span
          className={`font-display font-semibold tracking-tight ${
            theme === 'dark' ? 'text-[#F9F6F0]' : 'text-[#10281E]'
          } ${compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}
        >
          Sanduwara Lanka
        </span>
        <span
          className={`text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-medium ${
            theme === 'dark' ? 'text-[#D49A45]' : 'text-[#8C5828]'
          }`}
        >
          (PVT) LTD · Kurunegala
        </span>
      </div>
    </div>
  );
};
