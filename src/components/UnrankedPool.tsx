import React, { useRef, useState } from 'react';
import { ImagePlus, PlusSquare, Shuffle, Trash2 } from 'lucide-react';
import { CardAspect, CardSize, TierItem } from '../types/tier';
import { TierItemCard, getCardDimensions } from './TierItemCard';

interface UnrankedPoolProps {
  unrankedIds: string[];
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
  onPlaceSelectedInUnranked: () => void;
  onOpenAddModal: () => void;
  onUploadFiles: (files: FileList) => void;
  onShuffleUnranked: () => void;
  onClearUnranked: () => void;
}

export const UnrankedPool: React.FC<UnrankedPoolProps> = ({
  unrankedIds,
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
  onPlaceSelectedInUnranked,
  onOpenAddModal,
  onUploadFiles,
  onShuffleUnranked,
  onClearUnranked,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileDragOver, setFileDragOver] = useState(false);

  const isDropZoneActive = dropTarget?.zoneId === 'unranked';
  const { height: minCardHeight } = getCardDimensions(cardSize, cardAspect);

  return (
    <section aria-label="Unranked Items Pool" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Unranked Pool
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span aria-hidden="true">·</span> {unrankedIds.length}{' '}
            {unrankedIds.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Upload Images</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <PlusSquare className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>

          <button
            type="button"
            disabled={unrankedIds.length < 2}
            onClick={onShuffleUnranked}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>

          <button
            type="button"
            disabled={unrankedIds.length === 0}
            onClick={onClearUnranked}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Pool</span>
          </button>
        </div>
      </div>

      <div
        data-drop-zone="unranked"
        onClick={() => {
          if (selectedItemId) {
            onPlaceSelectedInUnranked();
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
            onUploadFiles(e.dataTransfer.files);
          }
        }}
        style={{ minHeight: `${minCardHeight + 36}px` }}
        className={`rounded-xl border border-dashed p-4 flex flex-wrap items-center gap-2.5 transition-colors ${
          isDropZoneActive || fileDragOver
            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
            : 'border-slate-300 dark:border-white/15 bg-white/70 dark:bg-[#151821]/70'
        }`}
      >
        {unrankedIds.length === 0 && !isDropZoneActive ? (
          <div className="w-full py-5 flex flex-col items-center justify-center text-center gap-2">
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              {fileDragOver
                ? 'Drop images to add them to the pool'
                : 'No unranked items remaining'}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Drag image files from your computer here, upload images, or create custom text cards.
            </p>
          </div>
        ) : (
          unrankedIds.map((itemId, idx) => {
            const item = items[itemId];
            if (!item) return null;
            const showInsertBefore =
              isDropZoneActive && dropTarget?.index === idx;
            const showInsertAfter =
              isDropZoneActive &&
              idx === unrankedIds.length - 1 &&
              dropTarget &&
              dropTarget.index >= unrankedIds.length;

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
                  zoneId="unranked"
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
          })
        )}

        {unrankedIds.length === 0 && isDropZoneActive && (
          <div
            style={{ height: `${minCardHeight}px` }}
            className="w-1 rounded-full bg-indigo-500 shrink-0"
          />
        )}
      </div>
    </section>
  );
};
