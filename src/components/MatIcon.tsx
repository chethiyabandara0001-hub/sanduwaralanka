import React from 'react';

interface MatIconProps {
  children: React.ReactNode;
  className?: string;
}

export const MatIcon: React.FC<MatIconProps> = ({ children, className = '' }) => {
  return (
    <span
      className={`material-icons select-none inline-flex items-center justify-center leading-none ${className}`}
      aria-hidden="true"
    >
      {children}
    </span>
  );
};
