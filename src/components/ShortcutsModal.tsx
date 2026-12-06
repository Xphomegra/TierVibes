import React from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: 'Drag card', action: 'Move between tiers or reorder within a row' },
  { keys: 'Click card + 1–9', action: 'Assign selected card directly to tier 1–9' },
  { keys: 'Click card + Row', action: 'Place selected card into clicked tier row' },
  { keys: 'Click card + U', action: 'Return selected card to Unranked Pool' },
  { keys: 'Ctrl / Cmd + Z', action: 'Undo last board action' },
  { keys: 'Ctrl / Cmd + Shift + Z', action: 'Redo undone board action' },
  { keys: 'Escape', action: 'Clear card selection or close modal' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Keyboard & Board Controls
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 divide-y divide-slate-200 dark:divide-white/8">
          {SHORTCUTS.map((row) => (
            <div
              key={row.keys}
              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {row.action}
              </span>
              <kbd className="px-2 py-1 text-[11px] font-mono rounded-md border border-slate-200 dark:border-white/12 bg-stone-50 dark:bg-[#0E1015] text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0">
                {row.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
