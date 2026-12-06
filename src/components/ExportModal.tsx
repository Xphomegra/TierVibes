import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { TierBoardState } from '../types/tier';
import { ExportOptions, renderBoardToCanvas } from '../utils/canvasExport';

interface ExportModalProps {
  isOpen: boolean;
  board: TierBoardState;
  defaultTheme: 'dark' | 'light';
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  board,
  defaultTheme,
  onClose,
}) => {
  const [options, setOptions] = useState<ExportOptions>({
    theme: defaultTheme,
    showHeader: true,
    showCaptions: board.showCaptions,
    includeUnranked: false,
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setOptions((prev) => ({
      ...prev,
      theme: defaultTheme,
      showCaptions: board.showCaptions,
    }));
  }, [isOpen, defaultTheme, board.showCaptions]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setRendering(true);

    renderBoardToCanvas(board, options)
      .then((canvas) => {
        if (!cancelled) {
          setPreviewUrl(canvas.toDataURL('image/png'));
          setRendering(false);
        }
      })
      .catch(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, board, options]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    const canvas = await renderBoardToCanvas(board, options);
    const link = document.createElement('a');
    const safeName = (board.title || 'tier-list')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `${safeName || 'tier-list'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Tier List as PNG"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between shrink-0">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Export PNG Image
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0E1015]">
              {(['dark', 'light'] as const).map((themeVal) => (
                <button
                  key={themeVal}
                  type="button"
                  onClick={() =>
                    setOptions((o) => ({ ...o, theme: themeVal }))
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    options.theme === themeVal
                      ? 'bg-white dark:bg-[#1C202B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {themeVal} Theme
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.showHeader}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, showHeader: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Include title</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.showCaptions}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, showCaptions: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Show image captions</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.includeUnranked}
                  onChange={(e) =>
                    setOptions((o) => ({
                      ...o,
                      includeUnranked: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Include unranked pool</span>
              </label>
            </div>
          </div>

          {/* Live Canvas Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-stone-100 dark:bg-[#0B0D11] p-3 flex items-center justify-center min-h-[260px]">
            {rendering && !previewUrl ? (
              <p className="text-xs text-slate-500">Rendering preview...</p>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt="Tier list export preview"
                className="max-w-full max-h-[50vh] rounded-lg shadow-md object-contain"
              />
            ) : null}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
