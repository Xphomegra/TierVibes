import React from 'react';
import { AppView } from '../types/tier';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenImportExport: () => void;
  onOpenShortcuts: () => void;
  onOpenExportPng: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  onOpenImportExport,
  onOpenShortcuts,
  onOpenExportPng,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-stone-50/90 dark:bg-[#0E1015]/90 backdrop-blur-md">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectView('board')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 font-[var(--font-display)] hover:opacity-85 transition-opacity"
        >
          TierVibes
        </button>

        <nav
          aria-label="Primary"
          className="hidden sm:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectView('board')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
              activeView === 'board'
                ? 'border-indigo-500 text-slate-900 dark:text-white'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Board
          </button>
          <button
            type="button"
            onClick={() => onSelectView('templates')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
              activeView === 'templates'
                ? 'border-indigo-500 text-slate-900 dark:text-white'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Templates
          </button>
          <button
            type="button"
            onClick={onOpenImportExport}
            className="whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          >
            Save / Load
          </button>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          >
            Shortcuts
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onSelectView(activeView === 'board' ? 'templates' : 'board')
            }
            className="sm:hidden px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {activeView === 'board' ? 'Templates' : 'Board'}
          </button>
          <button
            type="button"
            onClick={onOpenExportPng}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Export PNG
          </button>
        </div>
      </div>
    </header>
  );
};
