import React from 'react';

interface LineIconProps {
  name?: 'coconut' | 'fibre' | 'grading' | 'plantation' | 'dispatch' | 'partnership';
}

export const LineIcon: React.FC<LineIconProps> = ({ name = 'coconut' }) => {
  return (
    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#10281E]/8 text-[#10281E] border border-[#10281E]/15">
      {name === 'plantation' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21V9" />
          <path d="M12 9C12 5.5 8.5 3.5 4.5 4.5C6.5 7 9.5 8 12 9Z" />
          <path d="M12 9C12 5.5 15.5 3.5 19.5 4.5C17.5 7 14.5 8 12 9Z" />
          <path d="M12 11C9.5 9.5 6 10 3.5 12.5C6.5 13 9.5 12.5 12 11Z" />
          <path d="M12 11C14.5 9.5 18 10 20.5 12.5C17.5 13 14.5 12.5 12 11Z" />
          <path d="M7 21H17" />
        </svg>
      )}
      {name === 'grading' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 11L12 14L20 6" />
          <path d="M20 12V18C20 19.1 19.1 20 18 20H6C4.9 20 4 19.1 4 18V6C4 4.9 4.9 4 6 4H15" />
        </svg>
      )}
      {name === 'coconut' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="12" rx="7" ry="8.5" />
          <path d="M9.5 9.5h.01" />
          <path d="M14.5 9.5h.01" />
          <path d="M12 13h.01" />
          <path d="M8 5.5C10 8 14 8 16 5.5" />
        </svg>
      )}
      {name === 'fibre' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8C7 6 11 10 15 8C17.5 6.8 19.5 7 21 8" />
          <path d="M3 12C7 10 11 14 15 12C17.5 10.8 19.5 11 21 12" />
          <path d="M3 16C7 14 11 18 15 16C17.5 14.8 19.5 15 21 16" />
        </svg>
      )}
      {name === 'dispatch' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="6" width="13" height="10" rx="1.5" />
          <path d="M15 9H19L22 12.5V16H15V9Z" />
          <circle cx="6.5" cy="17.5" r="2" />
          <circle cx="18" cy="17.5" r="2" />
        </svg>
      )}
      {name === 'partnership' && (
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 13.85 4.63 15.55 5.68 16.9L4.5 20L7.8 18.9C9.05 19.6 10.48 20 12 20Z" />
          <path d="M8.5 11.5H15.5" />
          <path d="M8.5 14.5H13" />
        </svg>
      )}
    </div>
  );
};
