import React, { useState } from 'react';
import { Pencil, ImageOff } from 'lucide-react';
import { CardAspect, CardSize, TierItem } from '../types/tier';
import { getContrastTextColor } from '../utils/colorHelpers';

interface TierItemCardProps {
  item: TierItem;
  zoneId: string;
  index: number;
  cardSize: CardSize;
  cardAspect: CardAspect;
  showCaption: boolean;
  isSelected: boolean;
  isDraggingThis: boolean;
  isFloatingOverlay?: boolean;
  onPointerStart?: (
    e: React.PointerEvent<HTMLDivElement>,
    item: TierItem,
    zoneId: string,
    index: number
  ) => void;
  onSelectItem?: (itemId: string) => void;
  onEditItem?: (item: TierItem) => void;
}

export function getCardDimensions(size: CardSize, aspect: CardAspect) {
  const width = size === 'compact' ? 76 : size === 'large' ? 114 : 94;
  const height =
    aspect === 'portrait'
      ? Math.round(width * 1.28)
      : aspect === 'landscape'
      ? Math.round(width * 0.74)
      : width;
  return { width, height };
}

export const TierItemCard: React.FC<TierItemCardProps> = ({
  item,
  zoneId,
  index,
  cardSize,
  cardAspect,
  showCaption,
  isSelected,
  isDraggingThis,
  isFloatingOverlay = false,
  onPointerStart,
  onSelectItem,
  onEditItem,
}) => {
  const [imgError, setImgError] = useState(false);
  const { width, height } = getCardDimensions(cardSize, cardAspect);
  const hasValidImage = Boolean(item.imageUrl) && !imgError;

  const fallbackBg = item.accentColor || '#1E293B';
  const fallbackText = getContrastTextColor(fallbackBg);

  return (
    <div
      data-item-card={isFloatingOverlay ? undefined : item.id}
      data-zone-id={isFloatingOverlay ? undefined : zoneId}
      data-item-index={isFloatingOverlay ? undefined : index}
      role={isFloatingOverlay ? undefined : 'button'}
      tabIndex={isFloatingOverlay ? undefined : 0}
      aria-label={`${item.label}${isSelected ? ' (selected)' : ''}`}
      onPointerDown={(e) => {
        if (isFloatingOverlay) return;
        onPointerStart?.(e, item, zoneId, index);
      }}
      onClick={(e) => {
        if (isFloatingOverlay) return;
        e.stopPropagation();
        onSelectItem?.(item.id);
      }}
      onKeyDown={(e) => {
        if (isFloatingOverlay) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectItem?.(item.id);
        }
      }}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`group relative rounded-lg overflow-hidden select-none touch-none transition-transform duration-150 ${
        isFloatingOverlay
          ? 'shadow-2xl ring-2 ring-indigo-500 scale-[1.05] cursor-grabbing'
          : isDraggingThis
          ? 'opacity-25 scale-95 cursor-grabbing'
          : isSelected
          ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-stone-50 dark:ring-offset-[#151821] cursor-grab'
          : 'border border-slate-300/80 dark:border-white/12 hover:border-slate-400 dark:hover:border-white/30 cursor-grab'
      }`}
    >
      {hasValidImage ? (
        <>
          <img
            src={item.imageUrl}
            alt={item.label}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover pointer-events-none"
          />
          {showCaption && item.label && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-1.5 pt-4 pb-1.5 pointer-events-none">
              <p className="text-[11px] leading-tight font-semibold text-white line-clamp-2 drop-shadow-sm">
                {item.label}
              </p>
            </div>
          )}
        </>
      ) : (
        <div
          style={{ backgroundColor: fallbackBg, color: fallbackText }}
          className="w-full h-full flex flex-col items-center justify-center p-2 text-center pointer-events-none"
        >
          {imgError ? (
            <ImageOff className="w-4 h-4 opacity-70 mb-1" />
          ) : item.monogram ? (
            <span className="font-[var(--font-display)] font-bold text-lg leading-none tracking-tight mb-1 opacity-95">
              {item.monogram.slice(0, 3)}
            </span>
          ) : null}
          <span
            className={`font-semibold leading-tight line-clamp-3 ${
              cardSize === 'compact' ? 'text-[10px]' : 'text-[11px]'
            }`}
          >
            {item.label}
          </span>
        </div>
      )}

      {!isFloatingOverlay && onEditItem && (
        <button
          type="button"
          title="Edit card"
          aria-label={`Edit ${item.label}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onEditItem(item);
          }}
          className="absolute top-1 right-1 w-6 h-6 rounded-md bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex items-center justify-center hover:bg-indigo-600 transition-opacity duration-150"
        >
          <Pencil className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
