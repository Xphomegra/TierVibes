import React from 'react';
import { Trash2, Copy, ArrowRight, BookmarkPlus } from 'lucide-react';
import { SavedBoardSummary, TemplateDefinition } from '../types/tier';

interface TemplatesViewProps {
  templates: TemplateDefinition[];
  savedBoards: SavedBoardSummary[];
  currentBoardId: string;
  onApplyTemplate: (template: TemplateDefinition) => void;
  onSaveCurrentSnapshot: () => void;
  onLoadSavedBoard: (summary: SavedBoardSummary) => void;
  onDeleteSavedBoard: (id: string) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  savedBoards,
  currentBoardId,
  onApplyTemplate,
  onSaveCurrentSnapshot,
  onLoadSavedBoard,
  onDeleteSavedBoard,
}) => {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Saved Boards Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-[var(--font-display)] text-balance">
              Saved Boards & Templates
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Save snapshots of your current ranking or start fresh from a curated template.
            </p>
          </div>
          <button
            type="button"
            onClick={onSaveCurrentSnapshot}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Save Current Board</span>
          </button>
        </div>

        {savedBoards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No saved board snapshots yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Your active board auto-saves continuously. Click &ldquo;Save Current Board&rdquo; to store multiple distinct tier lists here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedBoards.map((saved) => {
              const isCurrent = saved.id === currentBoardId;
              return (
                <div
                  key={saved.id}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-1.5 flex items-center gap-1.5">
                      <span>{saved.tierCount} tiers</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {saved.rankedCount}/{saved.itemCount} ranked
                      </span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                            Active
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                      {saved.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      Updated {new Date(saved.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-white/8">
                    <button
                      type="button"
                      onClick={() => onLoadSavedBoard(saved)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Open Board</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedBoard(saved.id)}
                      aria-label={`Delete ${saved.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Starter Templates Section */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Starter Templates
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Loading a template replaces your active workspace canvas (your saved snapshots remain safe).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => {
            const previewBoard = tpl.build();
            const totalItems = Object.keys(previewBoard.items).length;
            return (
              <div
                key={tpl.id}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums flex items-center gap-1.5">
                    <span>{tpl.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{previewBoard.tiers.length} tiers</span>
                    <span aria-hidden="true">·</span>
                    <span>{totalItems} cards</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {tpl.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {tpl.description}
                  </p>

                  {/* Mini Tier Color Bar Preview */}
                  <div className="flex items-center gap-1 pt-2">
                    {previewBoard.tiers.map((t) => (
                      <div
                        key={t.id}
                        style={{ backgroundColor: t.color }}
                        className="h-2 flex-1 rounded-xs"
                        title={t.label}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onApplyTemplate(tpl)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
