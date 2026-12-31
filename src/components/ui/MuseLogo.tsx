import React from 'react';
import { twMerge } from 'tailwind-merge';

interface MuseLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const SIZES = {
  sm: { box: 'w-8 h-8', text: 'text-xl' },
  md: { box: 'w-9 h-9', text: 'text-2xl' },
  lg: { box: 'w-12 h-12', text: 'text-3xl' },
};

export function MuseLogo({ size = 'md', showWordmark = true, className }: MuseLogoProps) {
  const s = SIZES[size];
  return (
    <span className={twMerge('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={twMerge(
          s.box,
          'rounded-xl bg-marigold border-[2.5px] border-ink shadow-[2px_2px_0_#1D1438] flex items-center justify-center shrink-0'
        )}
      >
        <svg viewBox="0 0 32 32" className="w-[72%] h-[72%]" fill="none" aria-hidden="true">
          {/* Hanger hook */}
          <path
            d="M16 9.5C16 7 18.5 6.2 18.5 4.5C18.5 3.1 17.4 2.2 16 2.2C14.6 2.2 13.5 3.2 13.5 4.6"
            stroke="#1D1438"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Hanger frame */}
          <path
            d="M16 9.5L4.5 18.5C3.5 19.3 4 21 5.3 21H26.7C28 21 28.5 19.3 27.5 18.5L16 9.5Z"
            fill="#FFFDF7"
            stroke="#1D1438"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Muse sparkle */}
          <path
            d="M16 23.5L17.2 26.3L20 27.5L17.2 28.7L16 31.5L14.8 28.7L12 27.5L14.8 26.3L16 23.5Z"
            fill="#4A1D6E"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className={twMerge('font-display font-bold text-plum tracking-tight', s.text)}>
          MUSE
        </span>
      )}
    </span>
  );
}
