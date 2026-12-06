import React, { useRef, useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { TierBoardState } from '../types/tier';

interface ImportExportModalProps {
  isOpen: boolean;
  board: TierBoardState;
  onClose: () => void;
  onImportBoard: (board: TierBoardState) => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  board,
  onClose,
  onImportBoard,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(board, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (board.title || 'tier-list')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `${safeName || 'tier-list'}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !Array.isArray(parsed.tiers) ||
          typeof parsed.items !== 'object' ||
          !Array.isArray(parsed.unrankedIds)
        ) {
          setError('Invalid TierVibes JSON structure.');
          return;
        }
        onImportBoard({
          ...parsed,
          updatedAt: Date.now(),
        });
        onClose();
      } catch {
        setError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Save and Load JSON"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Save & Load Project File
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

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Export your board—including custom tier colors, layout settings, and uploaded cards—as a portable JSON file to back up or share.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/12 bg-stone-50 dark:bg-[#0E1015] p-5 hover:border-indigo-500 transition-colors"
            >
              <Download className="w-5 h-5 text-indigo-500" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Download JSON
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Save backup file
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/12 bg-stone-50 dark:bg-[#0E1015] p-5 hover:border-indigo-500 transition-colors"
            >
              <Upload className="w-5 h-5 text-indigo-500" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Load JSON
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Restore saved board
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleFileChange(e.target.files[0]);
                  e.target.value = '';
                }
              }}
            />
          </div>

          {error && <p className="text-xs text-rose-500">{error}</p>}
        </div>
      </div>
    </div>
  );
};
