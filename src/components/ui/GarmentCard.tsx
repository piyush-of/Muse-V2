import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface GarmentCardItem {
  id: string;
  thumbnailUrl?: string;
  photoUrl?: string;
  category: string;
  color: string;
  season?: string;
  formality?: string;
}

interface GarmentCardProps {
  item: GarmentCardItem;
  onClick?: () => void;
  showHanger?: boolean;
  compact?: boolean;
  className?: string;
  /** Optional inline SVG doodle for landing demo pieces (never used for real closet items). */
  demoGraphic?: React.ReactNode;
}

export const GarmentCard = React.memo(function GarmentCard({
  item,
  onClick,
  showHanger = false,
  compact = false,
  className,
  demoGraphic,
}: GarmentCardProps) {
  const imageSrc = item.thumbnailUrl || item.photoUrl || '';
  const Tag = onClick ? 'button' : 'div';

  return (
    <div className={twMerge('relative flex flex-col items-center', className)}>
      {showHanger && (
        <svg
          viewBox="0 0 64 28"
          className="w-12 h-6 -mb-1.5 z-10 text-ink shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 11C32 7 37 6 37 3.5C37 1.8 35.2 1 33 1C30.8 1 29.2 2.2 29.2 4"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M32 11L6 24.5C4.5 25.3 5 27 6.8 27H57.2C59 27 59.5 25.3 58 24.5L32 11Z"
            fill="#FFB000"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <Tag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={twMerge(
          'w-full text-left doodle-box-sm bg-paper p-2 transition-transform',
          onClick && 'cursor-pointer hover:-translate-y-1 hover:rotate-[-0.6deg]'
        )}
      >
        <div
          className={twMerge(
            'relative w-full aspect-[4/5] rounded-lg border-2 border-ink/15 bg-white flex items-center justify-center overflow-hidden p-1.5',
            compact && 'aspect-square'
          )}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={`${item.category} garment`}
              className="w-full h-full object-contain"
              loading="lazy"
              decoding="async"
            />
          ) : (
            demoGraphic || (
              <span
                className="w-12 h-12 rounded-full border-2 border-ink"
                style={{ backgroundColor: item.color }}
              />
            )
          )}
          <span
            className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full border-2 border-ink"
            style={{ backgroundColor: item.color }}
            title={item.color}
          />
        </div>

        <div className={twMerge('pt-2 px-0.5', compact && 'pt-1.5')}>
          <div className="flex items-center justify-between gap-1">
            <span className="font-display text-[11px] font-bold text-plum truncate">
              {item.category}
            </span>
            {!compact && item.season && (
              <span className="text-[10px] font-bold text-teal truncate">{item.season}</span>
            )}
          </div>
          {!compact && item.formality && (
            <p className="text-[11px] font-semibold text-ink/80 truncate">{item.formality}</p>
          )}
        </div>
      </Tag>
    </div>
  );
});
