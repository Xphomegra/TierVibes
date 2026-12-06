import React, { useEffect, useState } from 'react';
import { X, Trash2, Upload, Plus } from 'lucide-react';
import { TierItem, TierRowData } from '../types/tier';
import { ITEM_CARD_PALETTE } from '../utils/colorHelpers';

interface AddItemModalProps {
  isOpen: boolean;
  editingItem: TierItem | null;
  tiers: TierRowData[];
  currentZoneId: string;
  onClose: () => void;
  onCreateTextCards: (
    cards: Array<{ label: string; monogram?: string; accentColor: string }>,
    targetZoneId: string
  ) => void;
  onCreateImageUrlCard: (
    label: string,
    imageUrl: string,
    targetZoneId: string
  ) => void;
  onUploadFiles: (files: FileList, targetZoneId: string) => void;
  onUpdateItem: (
    itemId: string,
    patch: Partial<TierItem>,
    newZoneId?: string
  ) => void;
  onDeleteItem: (itemId: string) => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({
  isOpen,
  editingItem,
  tiers,
  currentZoneId,
  onClose,
  onCreateTextCards,
  onCreateImageUrlCard,
  onUploadFiles,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [tab, setTab] = useState<'text' | 'batch' | 'image-url' | 'upload'>('text');
  const [label, setLabel] = useState('');
  const [monogram, setMonogram] = useState('');
  const [accentColor, setAccentColor] = useState(ITEM_CARD_PALETTE[0].hex);
  const [imageUrl, setImageUrl] = useState('');
  const [batchText, setBatchText] = useState('');
  const [targetZone, setTargetZone] = useState('unranked');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingItem) {
      setLabel(editingItem.label);
      setMonogram(editingItem.monogram || '');
      setAccentColor(editingItem.accentColor || ITEM_CARD_PALETTE[0].hex);
      setImageUrl(editingItem.imageUrl || '');
      setTargetZone(currentZoneId || 'unranked');
    } else {
      setTab('text');
      setLabel('');
      setMonogram('');
      setAccentColor(ITEM_CARD_PALETTE[0].hex);
      setImageUrl('');
      setBatchText('');
      setTargetZone('unranked');
    }
  }, [isOpen, editingItem, currentZoneId]);

  if (!isOpen) return null;

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const trimmed = label.trim();
    if (!trimmed) {
      setError('Card title cannot be empty.');
      return;
    }
    onUpdateItem(
      editingItem.id,
      {
        label: trimmed,
        monogram: monogram.trim() || undefined,
        accentColor,
        imageUrl: imageUrl.trim() || undefined,
      },
      targetZone !== currentZoneId ? targetZone : undefined
    );
    onClose();
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'text') {
      const trimmed = label.trim();
      if (!trimmed) {
        setError('Enter a card label.');
        return;
      }
      onCreateTextCards(
        [
          {
            label: trimmed,
            monogram: monogram.trim() || undefined,
            accentColor,
          },
        ],
        targetZone
      );
      onClose();
    } else if (tab === 'batch') {
      const lines = batchText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) {
        setError('Enter at least one item name (one per line).');
        return;
      }
      onCreateTextCards(
        lines.map((line, i) => ({
          label: line,
          accentColor: ITEM_CARD_PALETTE[i % ITEM_CARD_PALETTE.length].hex,
        })),
        targetZone
      );
      onClose();
    } else if (tab === 'image-url') {
      const url = imageUrl.trim();
      if (!url) {
        setError('Enter an image URL.');
        return;
      }
      onCreateImageUrlCard(label.trim() || 'Image Item', url, targetZone);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingItem ? 'Edit Card' : 'Add Cards'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {editingItem ? 'Edit Card' : 'Add Cards to Board'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {editingItem ? (
          <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Card Label
              </label>
              <input
                type="text"
                value={label}
                maxLength={48}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
              />
            </div>

            {!editingItem.imageUrl && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Monogram (Optional, 1–3 chars)
                  </label>
                  <input
                    type="text"
                    value={monogram}
                    maxLength={3}
                    placeholder="e.g. TS"
                    onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Card Color
                  </span>
                  <div className="grid grid-cols-8 gap-1.5">
                    {ITEM_CARD_PALETTE.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onClick={() => setAccentColor(c.hex)}
                        style={{ backgroundColor: c.hex }}
                        className={`aspect-square rounded-md ${
                          accentColor === c.hex
                            ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-[#151821]'
                            : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Placement
              </label>
              <select
                value={targetZone}
                onChange={(e) => setTargetZone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
              >
                <option value="unranked">Unranked Pool</option>
                {tiers.map((t) => (
                  <option key={t.id} value={t.id}>
                    Tier {t.label}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(editingItem.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0E1015]">
              {(
                [
                  ['text', 'Text Card'],
                  ['batch', 'Batch List'],
                  ['upload', 'Upload'],
                  ['image-url', 'Image URL'],
                ] as const
              ).map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setError(null);
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    tab === id
                      ? 'bg-white dark:bg-[#1C202B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            {tab === 'upload' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Add directly to
                  </label>
                  <select
                    value={targetZone}
                    onChange={(e) => setTargetZone(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
                  >
                    <option value="unranked">Unranked Pool</option>
                    {tiers.map((t) => (
                      <option key={t.id} value={t.id}>
                        Tier {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-stone-50 dark:bg-[#0E1015] p-8 cursor-pointer hover:border-indigo-500 transition-colors">
                  <Upload className="w-6 h-6 text-indigo-500" />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Choose image files
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    PNG, JPG, WebP — multiple files supported
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        onUploadFiles(e.target.files, targetZone);
                        onClose();
                      }
                    }}
                  />
                </label>
              </div>
            ) : (
              <form onSubmit={handleCreateSubmit} className="space-y-4">
                {tab === 'text' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Card Label
                      </label>
                      <input
                        type="text"
                        autoFocus
                        value={label}
                        maxLength={48}
                        placeholder="e.g. Espresso Tonic"
                        onChange={(e) => setLabel(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Monogram (Optional, 1–3 chars)
                      </label>
                      <input
                        type="text"
                        value={monogram}
                        maxLength={3}
                        placeholder="e.g. ET"
                        onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Card Color
                      </span>
                      <div className="grid grid-cols-8 gap-1.5">
                        {ITEM_CARD_PALETTE.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            onClick={() => setAccentColor(c.hex)}
                            style={{ backgroundColor: c.hex }}
                            className={`aspect-square rounded-md ${
                              accentColor === c.hex
                                ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-[#151821]'
                                : ''
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {tab === 'batch' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Item Names (one per line)
                    </label>
                    <textarea
                      autoFocus
                      rows={5}
                      value={batchText}
                      onChange={(e) => setBatchText(e.target.value)}
                      placeholder={'Item Alpha\nItem Beta\nItem Gamma'}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100 resize-y"
                    />
                  </div>
                )}

                {tab === 'image-url' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Image URL
                      </label>
                      <input
                        type="url"
                        autoFocus
                        value={imageUrl}
                        placeholder="https://example.com/photo.jpg"
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Caption Label
                      </label>
                      <input
                        type="text"
                        value={label}
                        maxLength={48}
                        placeholder="Optional caption"
                        onChange={(e) => setLabel(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Add to
                  </label>
                  <select
                    value={targetZone}
                    onChange={(e) => setTargetZone(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-stone-50 dark:bg-[#0E1015] text-slate-900 dark:text-slate-100"
                  >
                    <option value="unranked">Unranked Pool</option>
                    {tiers.map((t) => (
                      <option key={t.id} value={t.id}>
                        Tier {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {error && <p className="text-xs text-rose-500">{error}</p>}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Board</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
