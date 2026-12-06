import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  SlidersHorizontal,
  Plus,
  Trash2,
  Eraser,
} from 'lucide-react';
import { CardAspect, CardSize, TierItem, TierRowData } from '../types/tier';
import { getContrastTextColor, TIER_COLOR_PALETTE } from '../utils/colorHelpers';
import { TierItemCard, getCardDimensions } from './TierItemCard';

interface TierRowProps {
  tier: TierRowData;
  tierIndex: number;
  totalTiers: number;
  items: Record<string, TierItem>;
  cardSize: CardSize;
  cardAspect: CardAspect;
  showCaptions: boolean;
  selectedItemId: string | null;
  draggingItemId: string | null;
  dropTarget: { zoneId: string; index: number } | null;
  onPointerStart: (
    e: React.PointerEvent<HTMLDivElement>,
    item: TierItem,
    zoneId: string,
    index: number
  ) => void;
  onSelectItem: (itemId: string) => void;
  onEditItem: (item: TierItem) => void;
  onPlaceSelectedInTier: (tierId: string) => void;
  onUpdateTier: (tierId: string, patch: Partial<Pick<TierRowData, 'label' | 'color'>>) => void;
  onMoveTier: (tierId: string, direction: 'up' | 'down') => void;
  onAddTierRelative: (tierId: string, position: 'above' | 'below') => void;
  onClearTier: (tierId: string) => void;
  onDeleteTier: (tierId: string) => void;
  onDropExternalFiles: (files: FileList, targetTierId: string) => void;
}

export const TierRow: React.FC<TierRowProps> = ({
  tier,
  tierIndex,
  totalTiers,
  items,
  cardSize,
  cardAspect,
  showCaptions,
  selectedItemId,
  draggingItemId,
  dropTarget,
  onPointerStart,
  onSelectItem,
  onEditItem,
  onPlaceSelectedInTier,
  onUpdateTier,
  onMoveTier,
  onAddTierRelative,
  onClearTier,
  onDeleteTier,
  onDropExternalFiles,
}) => {
  const [isEditingLabel, setIsEditingLabel] = useState(false);
  const [draftLabel, setDraftLabel] = useState(tier.label);
  const [showSettings, setShowSettings] = useState(false);
  const [fileDragOver, setFileDragOver] = useState(false);

  const settingsRef = useRef<HTMLDivElement>(null);
  const labelInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftLabel(tier.label);
  }, [tier.label]);

  useEffect(() => {
    if (isEditingLabel) {
      labelInputRef.current?.focus();
      labelInputRef.current?.select();
    }
  }, [isEditingLabel]);

  useEffect(() => {
    if (!showSettings) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSettings]);

  const commitLabel = () => {
    const trimmed = draftLabel.trim();
    if (trimmed && trimmed !== tier.label) {
      onUpdateTier(tier.id, { label: trimmed });
    } else {
      setDraftLabel(tier.label);
    }
    setIsEditingLabel(false);
  };

  const labelTextColor = getContrastTextColor(tier.color);
  const isDropZoneActive = dropTarget?.zoneId === tier.id;
  const { height: minCardHeight } = getCardDimensions(cardSize, cardAspect);
  const fontSizeClass =
    tier.label.length > 6
      ? 'text-sm'
      : tier.label.length > 3
      ? 'text-lg'
      : 'text-2xl';

  return (
    <div
      className={`relative flex items-stretch rounded-xl border transition-colors ${
        isDropZoneActive || fileDragOver
          ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821]'
      }`}
    >
      {/* Left Tier Label Block */}
      <div
        style={{ backgroundColor: tier.color, color: labelTextColor }}
        className="w-20 sm:w-28 shrink-0 rounded-l-[11px] flex flex-col items-center justify-center p-2 text-center select-none relative group"
      >
        {isEditingLabel ? (
          <input
            ref={labelInputRef}
            type="text"
            value={draftLabel}
            maxLength={24}
            onChange={(e) => setDraftLabel(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitLabel();
              if (e.key === 'Escape') {
                setDraftLabel(tier.label);
                setIsEditingLabel(false);
              }
            }}
            style={{ color: labelTextColor }}
            className="w-full text-center font-[var(--font-display)] font-bold text-base bg-black/15 rounded px-1 py-1 outline-none border border-current/40"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingLabel(true)}
            title="Click to rename tier"
            className={`w-full h-full flex flex-col items-center justify-center font-[var(--font-display)] font-bold leading-tight break-words px-1 ${fontSizeClass}`}
          >
            <span>{tier.label}</span>
          </button>
        )}
        <span className="absolute bottom-1 right-1.5 text-[10px] font-mono tabular-nums opacity-55 pointer-events-none">
          {tierIndex + 1}
        </span>
      </div>

      {/* Center Drop Zone */}
      <div
        data-drop-zone={tier.id}
        onClick={() => {
          if (selectedItemId) {
            onPlaceSelectedInTier(tier.id);
          }
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setFileDragOver(true);
          }
        }}
        onDragLeave={() => setFileDragOver(false)}
        onDrop={(e) => {
          setFileDragOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            e.preventDefault();
            onDropExternalFiles(e.dataTransfer.files, tier.id);
          }
        }}
        style={{ minHeight: `${minCardHeight + 24}px` }}
        className={`flex-1 p-3 flex flex-wrap items-center gap-2.5 transition-colors ${
          selectedItemId ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]' : ''
        }`}
      >
        {tier.itemIds.length === 0 && !isDropZoneActive && (
          <span className="text-xs text-slate-400 dark:text-slate-500 select-none px-1">
            {selectedItemId
              ? 'Click row to place selected card here'
              : 'Drop cards here'}
          </span>
        )}

        {tier.itemIds.map((itemId, idx) => {
          const item = items[itemId];
          if (!item) return null;
          const showInsertBefore =
            isDropZoneActive && dropTarget?.index === idx;
          const showInsertAfter =
            isDropZoneActive &&
            idx === tier.itemIds.length - 1 &&
            dropTarget &&
            dropTarget.index >= tier.itemIds.length;

          return (
            <React.Fragment key={item.id}>
              {showInsertBefore && (
                <div
                  style={{ height: `${minCardHeight}px` }}
                  className="w-1 rounded-full bg-indigo-500 shrink-0"
                />
              )}
              <TierItemCard
                item={item}
                zoneId={tier.id}
                index={idx}
                cardSize={cardSize}
                cardAspect={cardAspect}
                showCaption={showCaptions}
                isSelected={selectedItemId === item.id}
                isDraggingThis={draggingItemId === item.id}
                onPointerStart={onPointerStart}
                onSelectItem={onSelectItem}
                onEditItem={onEditItem}
              />
              {showInsertAfter && (
                <div
                  style={{ height: `${minCardHeight}px` }}
                  className="w-1 rounded-full bg-indigo-500 shrink-0"
                />
              )}
            </React.Fragment>
          );
        })}

        {tier.itemIds.length === 0 && isDropZoneActive && (
          <div
            style={{ height: `${minCardHeight}px` }}
            className="w-1 rounded-full bg-indigo-500 shrink-0"
          />
        )}
      </div>

      {/* Right Control Strip */}
      <div
        ref={settingsRef}
        className="w-11 sm:w-12 shrink-0 border-l border-slate-200 dark:border-white/8 flex flex-col items-center justify-center gap-1 py-1.5 relative"
      >
        <button
          type="button"
          disabled={tierIndex === 0}
          onClick={() => onMoveTier(tier.id, 'up')}
          title="Move tier up"
          aria-label={`Move ${tier.label} tier up`}
          className="w-8 h-7 rounded-md flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-25 disabled:pointer-events-none transition-colors"
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          title="Tier settings"
          aria-label={`Settings for ${tier.label} tier`}
          aria-expanded={showSettings}
          className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors ${
            showSettings
              ? 'bg-indigo-600 text-white'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          disabled={tierIndex === totalTiers - 1}
          onClick={() => onMoveTier(tier.id, 'down')}
          title="Move tier down"
          aria-label={`Move ${tier.label} tier down`}
          className="w-8 h-7 rounded-md flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-25 disabled:pointer-events-none transition-colors"
        >
          <ChevronDown className="w-4 h-4" />
        </button>

        {showSettings && (
          <div className="absolute right-12 top-1/2 -translate-y-1/2 z-40 w-64 rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#1A1E29] shadow-xl p-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Tier Label
              </label>
              <input
                type="text"
                value={tier.label}
                maxLength={24}
                onChange={(e) => onUpdateTier(tier.id, { label: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Tier Color
                </span>
                <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
                  <span>Custom</span>
                  <input
                    type="color"
                    value={tier.color}
                    onChange={(e) => onUpdateTier(tier.id, { color: e.target.value })}
                    className="w-5 h-5 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {TIER_COLOR_PALETTE.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    aria-label={swatch.name}
                    onClick={() => onUpdateTier(tier.id, { color: swatch.hex })}
                    style={{ backgroundColor: swatch.hex }}
                    className={`w-full aspect-square rounded-md transition-transform ${
                      tier.color.toLowerCase() === swatch.hex.toLowerCase()
                        ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-2 ring-offset-white dark:ring-offset-[#1A1E29] scale-105'
                        : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onAddTierRelative(tier.id, 'above');
                  setShowSettings(false);
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Row Above</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddTierRelative(tier.id, 'below');
                  setShowSettings(false);
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Row Below</span>
              </button>
              <button
                type="button"
                disabled={tier.itemIds.length === 0}
                onClick={() => {
                  onClearTier(tier.id);
                  setShowSettings(false);
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear Row</span>
              </button>
              <button
                type="button"
                disabled={totalTiers <= 1}
                onClick={() => {
                  onDeleteTier(tier.id);
                  setShowSettings(false);
                }}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Row</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
