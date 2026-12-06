import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Plus,
  RotateCcw,
  Sun,
  Moon,
  Captions,
} from 'lucide-react';
import {
  AppView,
  CardAspect,
  CardSize,
  SavedBoardSummary,
  TemplateDefinition,
  TierBoardState,
  TierItem,
} from './types/tier';
import { createId, STARTER_TEMPLATES } from './data/templates';
import { TIER_COLOR_PALETTE } from './utils/colorHelpers';
import { compressImageFile, stripFileExtension } from './utils/imageHelpers';
import { TopBar } from './components/TopBar';
import { TierRow } from './components/TierRow';
import { TierItemCard } from './components/TierItemCard';
import { UnrankedPool } from './components/UnrankedPool';
import { AddItemModal } from './components/AddItemModal';
import { TemplatesView } from './components/TemplatesView';
import { ExportModal } from './components/ExportModal';
import { ImportExportModal } from './components/ImportExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';

const STORAGE_BOARD_KEY = 'rankgrid_active_board_v1';
const STORAGE_SAVED_KEY = 'rankgrid_saved_boards_v1';
const STORAGE_THEME_KEY = 'rankgrid_theme_v1';

interface DragSession {
  item: TierItem;
  sourceZoneId: string;
  sourceIndex: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  cursorX: number;
  cursorY: number;
  isActive: boolean;
}

function loadInitialBoard(): TierBoardState {
  try {
    const raw = localStorage.getItem(STORAGE_BOARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tiers) && parsed.items) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default template
  }
  return STARTER_TEMPLATES[0].build();
}

function loadSavedBoards(): SavedBoardSummary[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore corrupt cache
  }
  return [];
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore
  }
  return 'dark';
}

export default function App() {
  const [board, setBoard] = useState<TierBoardState>(loadInitialBoard);
  const [savedBoards, setSavedBoards] = useState<SavedBoardSummary[]>(loadSavedBoards);
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [activeView, setActiveView] = useState<AppView>('board');

  const [past, setPast] = useState<TierBoardState[]>([]);
  const [future, setFuture] = useState<TierBoardState[]>([]);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [dragSession, setDragSession] = useState<DragSession | null>(null);
  const [dropTarget, setDropTarget] = useState<{ zoneId: string; index: number } | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TierItem | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [importExportOpen, setImportExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2600);
  }, []);

  // Sync HTML dark class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Persist active board
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOARD_KEY, JSON.stringify(board));
    } catch {
      // Ignore quota exceeded silently
    }
  }, [board]);

  // Persist saved boards
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedBoards));
    } catch {
      // Ignore quota exceeded silently
    }
  }, [savedBoards]);

  const commitBoardChange = useCallback(
    (updater: (prev: TierBoardState) => TierBoardState, recordHistory = true) => {
      setBoard((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        if (recordHistory) {
          setPast((p) => [...p.slice(-39), prev]);
          setFuture([]);
        }
        return { ...next, updatedAt: Date.now() };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setBoard((current) => {
        setFuture((f) => [current, ...f.slice(0, 39)]);
        return previous;
      });
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setBoard((current) => {
        setPast((p) => [...p.slice(-39), current]);
        return next;
      });
      return prevFuture.slice(1);
    });
  }, []);

  const findItemZone = useCallback(
    (itemId: string, state: TierBoardState = board): string => {
      for (const tier of state.tiers) {
        if (tier.itemIds.includes(itemId)) return tier.id;
      }
      return 'unranked';
    },
    [board]
  );

  const moveItemToZone = useCallback(
    (itemId: string, targetZoneId: string, targetIndex?: number) => {
      commitBoardChange((prev) => {
        const cleanTiers = prev.tiers.map((t) => ({
          ...t,
          itemIds: t.itemIds.filter((id) => id !== itemId),
        }));
        const cleanUnranked = prev.unrankedIds.filter((id) => id !== itemId);

        if (targetZoneId === 'unranked') {
          const idx =
            typeof targetIndex === 'number'
              ? Math.max(0, Math.min(targetIndex, cleanUnranked.length))
              : cleanUnranked.length;
          cleanUnranked.splice(idx, 0, itemId);
          return {
            ...prev,
            tiers: cleanTiers,
            unrankedIds: cleanUnranked,
          };
        }

        const nextTiers = cleanTiers.map((t) => {
          if (t.id !== targetZoneId) return t;
          const nextIds = [...t.itemIds];
          const idx =
            typeof targetIndex === 'number'
              ? Math.max(0, Math.min(targetIndex, nextIds.length))
              : nextIds.length;
          nextIds.splice(idx, 0, itemId);
          return { ...t, itemIds: nextIds };
        });

        return {
          ...prev,
          tiers: nextTiers,
          unrankedIds: cleanUnranked,
        };
      });
    },
    [commitBoardChange]
  );

  // Pointer Drag-and-Drop Engine
  const handlePointerStart = useCallback(
    (
      e: React.PointerEvent<HTMLDivElement>,
      item: TierItem,
      zoneId: string,
      index: number
    ) => {
      if (e.button !== 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      setDragSession({
        item,
        sourceZoneId: zoneId,
        sourceIndex: index,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        cursorX: e.clientX,
        cursorY: e.clientY,
        isActive: false,
      });
    },
    []
  );

  const dragSessionRef = useRef(dragSession);
  dragSessionRef.current = dragSession;
  const dropTargetRef = useRef(dropTarget);
  dropTargetRef.current = dropTarget;

  useEffect(() => {
    if (!dragSession) return;

    const computeHitTarget = (clientX: number, clientY: number, draggingId: string) => {
      const elements = document.elementsFromPoint(clientX, clientY);
      let zoneEl: HTMLElement | null = null;
      let cardEl: HTMLElement | null = null;

      for (const el of elements) {
        if (!cardEl && el instanceof HTMLElement && el.dataset.itemCard) {
          if (el.dataset.itemCard !== draggingId) {
            cardEl = el;
          }
        }
        if (!zoneEl && el instanceof HTMLElement && el.dataset.dropZone) {
          zoneEl = el;
        }
      }

      if (!zoneEl) return null;
      const zoneId = zoneEl.dataset.dropZone!;

      // Compute items currently in zone (excluding the dragged item)
      const currentList =
        zoneId === 'unranked'
          ? board.unrankedIds.filter((id) => id !== draggingId)
          : (board.tiers.find((t) => t.id === zoneId)?.itemIds || []).filter(
              (id) => id !== draggingId
            );

      if (cardEl && cardEl.dataset.zoneId === zoneId) {
        const hoveredId = cardEl.dataset.itemCard!;
        const hoveredFilteredIdx = currentList.indexOf(hoveredId);
        if (hoveredFilteredIdx !== -1) {
          const rect = cardEl.getBoundingClientRect();
          const isAfter = clientX > rect.left + rect.width / 2;
          return {
            zoneId,
            index: isAfter ? hoveredFilteredIdx + 1 : hoveredFilteredIdx,
          };
        }
      }

      // If hovering empty space inside the drop zone, figure out closest row/end
      const cardsInZone = Array.from(
        zoneEl.querySelectorAll<HTMLElement>('[data-item-card]')
      ).filter((el) => el.dataset.itemCard !== draggingId);

      if (cardsInZone.length === 0) {
        return { zoneId, index: 0 };
      }

      // Find nearest insertion point based on pointer coordinates
      let insertIdx = cardsInZone.length;
      for (let i = 0; i < cardsInZone.length; i++) {
        const rect = cardsInZone[i].getBoundingClientRect();
        const sameRow = clientY >= rect.top - 10 && clientY <= rect.bottom + 10;
        if (clientY < rect.top - 10) {
          insertIdx = i;
          break;
        }
        if (sameRow && clientX < rect.left + rect.width / 2) {
          insertIdx = i;
          break;
        }
      }

      return { zoneId, index: insertIdx };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragSessionRef.current;
      if (!current) return;

      const dist = Math.hypot(e.clientX - current.startX, e.clientY - current.startY);
      const isActive = current.isActive || dist > 5;

      if (isActive) {
        const target = computeHitTarget(e.clientX, e.clientY, current.item.id);
        setDropTarget(target);
      }

      setDragSession((prev) =>
        prev
          ? {
              ...prev,
              cursorX: e.clientX,
              cursorY: e.clientY,
              isActive,
            }
          : null
      );
    };

    const handlePointerUp = () => {
      const current = dragSessionRef.current;
      const target = dropTargetRef.current;
      if (current?.isActive && target) {
        moveItemToZone(current.item.id, target.zoneId, target.index);
        setSelectedItemId(null);
      }
      setDragSession(null);
      setDropTarget(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragSession?.item.id, board, moveItemToZone]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (isInputFocused) return;
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (isInputFocused) return;
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Escape') {
        setSelectedItemId(null);
        setAddModalOpen(false);
        setEditingItem(null);
        setExportModalOpen(false);
        setImportExportOpen(false);
        setShortcutsOpen(false);
        return;
      }

      if (isInputFocused || !selectedItemId) return;

      if (/^[1-9]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const targetTier = board.tiers[idx];
        if (targetTier) {
          e.preventDefault();
          moveItemToZone(selectedItemId, targetTier.id);
          setSelectedItemId(null);
        }
      } else if (e.key.toLowerCase() === 'u' || e.key === 'Backspace') {
        e.preventDefault();
        moveItemToZone(selectedItemId, 'unranked');
        setSelectedItemId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [board.tiers, selectedItemId, handleUndo, handleRedo, moveItemToZone]);

  // Tier operations
  const handleUpdateTier = (
    tierId: string,
    patch: Partial<{ label: string; color: string }>
  ) => {
    commitBoardChange((prev) => ({
      ...prev,
      tiers: prev.tiers.map((t) => (t.id === tierId ? { ...t, ...patch } : t)),
    }));
  };

  const handleMoveTier = (tierId: string, direction: 'up' | 'down') => {
    commitBoardChange((prev) => {
      const idx = prev.tiers.findIndex((t) => t.id === tierId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= prev.tiers.length) return prev;
      const nextTiers = [...prev.tiers];
      [nextTiers[idx], nextTiers[swapIdx]] = [nextTiers[swapIdx], nextTiers[idx]];
      return { ...prev, tiers: nextTiers };
    });
  };

  const handleAddTier = (
    referenceTierId?: string,
    position: 'above' | 'below' = 'below'
  ) => {
    commitBoardChange((prev) => {
      const nextColor =
        TIER_COLOR_PALETTE[prev.tiers.length % TIER_COLOR_PALETTE.length].hex;
      const defaultLabels = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
      const nextLabel =
        defaultLabels[prev.tiers.length] || `T${prev.tiers.length + 1}`;
      const newTier = {
        id: createId('tier'),
        label: nextLabel,
        color: nextColor,
        itemIds: [],
      };

      if (!referenceTierId) {
        return { ...prev, tiers: [...prev.tiers, newTier] };
      }

      const idx = prev.tiers.findIndex((t) => t.id === referenceTierId);
      if (idx === -1) return { ...prev, tiers: [...prev.tiers, newTier] };
      const insertAt = position === 'above' ? idx : idx + 1;
      const nextTiers = [...prev.tiers];
      nextTiers.splice(insertAt, 0, newTier);
      return { ...prev, tiers: nextTiers };
    });
  };

  const handleClearTier = (tierId: string) => {
    commitBoardChange((prev) => {
      const tier = prev.tiers.find((t) => t.id === tierId);
      if (!tier || tier.itemIds.length === 0) return prev;
      return {
        ...prev,
        tiers: prev.tiers.map((t) =>
          t.id === tierId ? { ...t, itemIds: [] } : t
        ),
        unrankedIds: [...prev.unrankedIds, ...tier.itemIds],
      };
    });
  };

  const handleDeleteTier = (tierId: string) => {
    commitBoardChange((prev) => {
      if (prev.tiers.length <= 1) return prev;
      const tier = prev.tiers.find((t) => t.id === tierId);
      if (!tier) return prev;
      return {
        ...prev,
        tiers: prev.tiers.filter((t) => t.id !== tierId),
        unrankedIds: [...prev.unrankedIds, ...tier.itemIds],
      };
    });
  };

  const handleResetRanks = () => {
    commitBoardChange((prev) => {
      const allRankedIds = prev.tiers.flatMap((t) => t.itemIds);
      if (allRankedIds.length === 0) return prev;
      return {
        ...prev,
        tiers: prev.tiers.map((t) => ({ ...t, itemIds: [] })),
        unrankedIds: [...prev.unrankedIds, ...allRankedIds],
      };
    });
    showNotice('All ranked cards returned to Unranked Pool');
  };

  // Item creation & editing
  const handleUploadFiles = async (files: FileList, targetZoneId = 'unranked') => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (imageFiles.length === 0) {
      showNotice('Please select valid image files');
      return;
    }

    const created: TierItem[] = [];
    for (const file of imageFiles) {
      try {
        const dataUrl = await compressImageFile(file);
        created.push({
          id: createId('item'),
          label: stripFileExtension(file.name) || 'Image',
          imageUrl: dataUrl,
        });
      } catch {
        // Skip unreadable image
      }
    }

    if (created.length === 0) return;

    commitBoardChange((prev) => {
      const nextItems = { ...prev.items };
      created.forEach((item) => {
        nextItems[item.id] = item;
      });
      const newIds = created.map((c) => c.id);

      if (targetZoneId === 'unranked') {
        return {
          ...prev,
          items: nextItems,
          unrankedIds: [...prev.unrankedIds, ...newIds],
        };
      }

      return {
        ...prev,
        items: nextItems,
        tiers: prev.tiers.map((t) =>
          t.id === targetZoneId ? { ...t, itemIds: [...t.itemIds, ...newIds] } : t
        ),
      };
    });

    showNotice(
      `Added ${created.length} ${created.length === 1 ? 'image' : 'images'}`
    );
  };

  const handleCreateTextCards = (
    cards: Array<{ label: string; monogram?: string; accentColor: string }>,
    targetZoneId: string
  ) => {
    const created: TierItem[] = cards.map((c) => ({
      id: createId('item'),
      label: c.label,
      monogram: c.monogram,
      accentColor: c.accentColor,
    }));

    commitBoardChange((prev) => {
      const nextItems = { ...prev.items };
      created.forEach((item) => {
        nextItems[item.id] = item;
      });
      const newIds = created.map((c) => c.id);

      if (targetZoneId === 'unranked') {
        return {
          ...prev,
          items: nextItems,
          unrankedIds: [...prev.unrankedIds, ...newIds],
        };
      }

      return {
        ...prev,
        items: nextItems,
        tiers: prev.tiers.map((t) =>
          t.id === targetZoneId ? { ...t, itemIds: [...t.itemIds, ...newIds] } : t
        ),
      };
    });
  };

  const handleCreateImageUrlCard = (
    label: string,
    imageUrl: string,
    targetZoneId: string
  ) => {
    const item: TierItem = {
      id: createId('item'),
      label,
      imageUrl,
    };

    commitBoardChange((prev) => {
      const nextItems = { ...prev.items, [item.id]: item };
      if (targetZoneId === 'unranked') {
        return {
          ...prev,
          items: nextItems,
          unrankedIds: [...prev.unrankedIds, item.id],
        };
      }
      return {
        ...prev,
        items: nextItems,
        tiers: prev.tiers.map((t) =>
          t.id === targetZoneId ? { ...t, itemIds: [...t.itemIds, item.id] } : t
        ),
      };
    });
  };

  const handleUpdateItem = (
    itemId: string,
    patch: Partial<TierItem>,
    newZoneId?: string
  ) => {
    commitBoardChange((prev) => {
      const existing = prev.items[itemId];
      if (!existing) return prev;
      const updatedItems = {
        ...prev.items,
        [itemId]: { ...existing, ...patch },
      };

      if (!newZoneId) {
        return { ...prev, items: updatedItems };
      }

      const cleanTiers = prev.tiers.map((t) => ({
        ...t,
        itemIds: t.itemIds.filter((id) => id !== itemId),
      }));
      const cleanUnranked = prev.unrankedIds.filter((id) => id !== itemId);

      if (newZoneId === 'unranked') {
        return {
          ...prev,
          items: updatedItems,
          tiers: cleanTiers,
          unrankedIds: [...cleanUnranked, itemId],
        };
      }

      return {
        ...prev,
        items: updatedItems,
        tiers: cleanTiers.map((t) =>
          t.id === newZoneId ? { ...t, itemIds: [...t.itemIds, itemId] } : t
        ),
        unrankedIds: cleanUnranked,
      };
    });
  };

  const handleDeleteItem = (itemId: string) => {
    commitBoardChange((prev) => {
      const nextItems = { ...prev.items };
      delete nextItems[itemId];
      return {
        ...prev,
        items: nextItems,
        tiers: prev.tiers.map((t) => ({
          ...t,
          itemIds: t.itemIds.filter((id) => id !== itemId),
        })),
        unrankedIds: prev.unrankedIds.filter((id) => id !== itemId),
      };
    });
    if (selectedItemId === itemId) setSelectedItemId(null);
  };

  const handleShuffleUnranked = () => {
    commitBoardChange((prev) => {
      const copy = [...prev.unrankedIds];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return { ...prev, unrankedIds: copy };
    });
  };

  const handleClearUnranked = () => {
    commitBoardChange((prev) => {
      if (prev.unrankedIds.length === 0) return prev;
      const nextItems = { ...prev.items };
      prev.unrankedIds.forEach((id) => delete nextItems[id]);
      return {
        ...prev,
        items: nextItems,
        unrankedIds: [],
      };
    });
  };

  // Templates & Saved Boards
  const handleApplyTemplate = (tpl: TemplateDefinition) => {
    const newBoard = tpl.build();
    commitBoardChange(() => newBoard);
    setSelectedItemId(null);
    setActiveView('board');
    showNotice(`Loaded "${tpl.name}" template`);
  };

  const handleSaveCurrentSnapshot = () => {
    const rankedCount = board.tiers.reduce((acc, t) => acc + t.itemIds.length, 0);
    const totalItems = Object.keys(board.items).length;
    const summary: SavedBoardSummary = {
      id: board.id,
      title: board.title || 'Untitled Tier List',
      tierCount: board.tiers.length,
      itemCount: totalItems,
      rankedCount,
      updatedAt: Date.now(),
      board: JSON.parse(JSON.stringify(board)),
    };

    setSavedBoards((prev) => {
      const exists = prev.some((s) => s.id === summary.id);
      if (exists) {
        return prev.map((s) => (s.id === summary.id ? summary : s));
      }
      return [summary, ...prev];
    });
    showNotice(`Saved "${summary.title}" to My Boards`);
  };

  const handleLoadSavedBoard = (summary: SavedBoardSummary) => {
    commitBoardChange(() => JSON.parse(JSON.stringify(summary.board)));
    setSelectedItemId(null);
    setActiveView('board');
    showNotice(`Opened "${summary.title}"`);
  };

  const handleDeleteSavedBoard = (id: string) => {
    setSavedBoards((prev) => prev.filter((s) => s.id !== id));
    showNotice('Deleted saved board');
  };

  const stats = useMemo(() => {
    const rankedCount = board.tiers.reduce((acc, t) => acc + t.itemIds.length, 0);
    const totalCount = rankedCount + board.unrankedIds.length;
    return { rankedCount, totalCount };
  }, [board]);

  return (
    <div
      onClick={() => setSelectedItemId(null)}
      className="min-h-screen flex flex-col bg-stone-50 text-slate-900 dark:bg-[#0E1015] dark:text-slate-100 transition-colors"
    >
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenImportExport={() => setImportExportOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenExportPng={() => setExportModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'templates' ? (
          <TemplatesView
            templates={STARTER_TEMPLATES}
            savedBoards={savedBoards}
            currentBoardId={board.id}
            onApplyTemplate={handleApplyTemplate}
            onSaveCurrentSnapshot={handleSaveCurrentSnapshot}
            onLoadSavedBoard={handleLoadSavedBoard}
            onDeleteSavedBoard={handleDeleteSavedBoard}
          />
        ) : (
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
            {/* Workspace Header & Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="space-y-1 min-w-0 flex-1">
                <input
                  type="text"
                  value={board.title}
                  maxLength={72}
                  aria-label="Tier list title"
                  placeholder="Untitled Tier List"
                  onChange={(e) =>
                    commitBoardChange(
                      (prev) => ({ ...prev, title: e.target.value }),
                      false
                    )
                  }
                  className="w-full bg-transparent font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white outline-none focus:bg-slate-200/50 dark:focus:bg-white/5 rounded-md px-1 -mx-1 transition-colors"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{board.tiers.length} tiers</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {stats.rankedCount} of {stats.totalCount} ranked
                  </span>
                  {selectedItemId && board.items[selectedItemId] && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                        Selected: {board.items[selectedItemId].label} (press 1–
                        {Math.min(9, board.tiers.length)} or click row)
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Workspace Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] p-0.5">
                  <button
                    type="button"
                    disabled={past.length === 0}
                    onClick={handleUndo}
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={future.length === 0}
                    onClick={handleRedo}
                    title="Redo (Ctrl+Shift+Z)"
                    aria-label="Redo"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <Redo2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Size Segmented Control */}
                <div
                  aria-label="Card size"
                  className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] p-0.5 text-xs font-medium"
                >
                  {(
                    [
                      ['compact', 'S'],
                      ['standard', 'M'],
                      ['large', 'L'],
                    ] as Array<[CardSize, string]>
                  ).map(([sizeVal, label]) => (
                    <button
                      key={sizeVal}
                      type="button"
                      onClick={() =>
                        commitBoardChange(
                          (prev) => ({ ...prev, cardSize: sizeVal }),
                          false
                        )
                      }
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        board.cardSize === sizeVal
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Card Aspect Segmented Control */}
                <div
                  aria-label="Card aspect ratio"
                  className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] p-0.5 text-xs font-medium"
                >
                  {(
                    [
                      ['square', '1:1'],
                      ['portrait', '3:4'],
                      ['landscape', '4:3'],
                    ] as Array<[CardAspect, string]>
                  ).map(([aspectVal, label]) => (
                    <button
                      key={aspectVal}
                      type="button"
                      onClick={() =>
                        commitBoardChange(
                          (prev) => ({ ...prev, cardAspect: aspectVal }),
                          false
                        )
                      }
                      className={`px-2 py-1 rounded-md font-mono transition-colors ${
                        board.cardAspect === aspectVal
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    commitBoardChange(
                      (prev) => ({ ...prev, showCaptions: !prev.showCaptions }),
                      false
                    )
                  }
                  title="Toggle captions on image cards"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    board.showCaptions
                      ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5" />
                  <span>Captions</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddTier()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Tier</span>
                </button>

                <button
                  type="button"
                  disabled={stats.rankedCount === 0}
                  onClick={handleResetRanks}
                  title="Return all ranked cards to Unranked Pool"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Ranks</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
                  }
                  aria-label={`Switch to ${
                    theme === 'dark' ? 'light' : 'dark'
                  } theme`}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="p-2 rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#151821] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Tier Rows */}
            <section aria-label="Tier Rows" className="space-y-2">
              {board.tiers.map((tier, idx) => (
                <TierRow
                  key={tier.id}
                  tier={tier}
                  tierIndex={idx}
                  totalTiers={board.tiers.length}
                  items={board.items}
                  cardSize={board.cardSize}
                  cardAspect={board.cardAspect}
                  showCaptions={board.showCaptions}
                  selectedItemId={selectedItemId}
                  draggingItemId={
                    dragSession?.isActive ? dragSession.item.id : null
                  }
                  dropTarget={dropTarget}
                  onPointerStart={handlePointerStart}
                  onSelectItem={(id) =>
                    setSelectedItemId((prev) => (prev === id ? null : id))
                  }
                  onEditItem={(item) => {
                    setEditingItem(item);
                    setAddModalOpen(true);
                  }}
                  onPlaceSelectedInTier={(tierId) => {
                    if (!selectedItemId) return;
                    moveItemToZone(selectedItemId, tierId);
                    setSelectedItemId(null);
                  }}
                  onUpdateTier={handleUpdateTier}
                  onMoveTier={handleMoveTier}
                  onAddTierRelative={handleAddTier}
                  onClearTier={handleClearTier}
                  onDeleteTier={handleDeleteTier}
                  onDropExternalFiles={handleUploadFiles}
                />
              ))}
            </section>

            {/* Unranked Pool */}
            <UnrankedPool
              unrankedIds={board.unrankedIds}
              items={board.items}
              cardSize={board.cardSize}
              cardAspect={board.cardAspect}
              showCaptions={board.showCaptions}
              selectedItemId={selectedItemId}
              draggingItemId={
                dragSession?.isActive ? dragSession.item.id : null
              }
              dropTarget={dropTarget}
              onPointerStart={handlePointerStart}
              onSelectItem={(id) =>
                setSelectedItemId((prev) => (prev === id ? null : id))
              }
              onEditItem={(item) => {
                setEditingItem(item);
                setAddModalOpen(true);
              }}
              onPlaceSelectedInUnranked={() => {
                if (!selectedItemId) return;
                moveItemToZone(selectedItemId, 'unranked');
                setSelectedItemId(null);
              }}
              onOpenAddModal={() => {
                setEditingItem(null);
                setAddModalOpen(true);
              }}
              onUploadFiles={(files) => handleUploadFiles(files, 'unranked')}
              onShuffleUnranked={handleShuffleUnranked}
              onClearUnranked={handleClearUnranked}
            />
          </div>
        )}
      </main>

      {/* Floating Drag Preview */}
      {dragSession?.isActive && (
        <div
          style={{
            left: `${dragSession.cursorX - dragSession.offsetX}px`,
            top: `${dragSession.cursorY - dragSession.offsetY}px`,
          }}
          className="fixed z-50 pointer-events-none"
        >
          <TierItemCard
            item={dragSession.item}
            zoneId={dragSession.sourceZoneId}
            index={dragSession.sourceIndex}
            cardSize={board.cardSize}
            cardAspect={board.cardAspect}
            showCaption={board.showCaptions}
            isSelected={false}
            isDraggingThis={false}
            isFloatingOverlay
          />
        </div>
      )}

      {/* Modals */}
      <AddItemModal
        isOpen={addModalOpen}
        editingItem={editingItem}
        tiers={board.tiers}
        currentZoneId={editingItem ? findItemZone(editingItem.id) : 'unranked'}
        onClose={() => {
          setAddModalOpen(false);
          setEditingItem(null);
        }}
        onCreateTextCards={handleCreateTextCards}
        onCreateImageUrlCard={handleCreateImageUrlCard}
        onUploadFiles={handleUploadFiles}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
      />

      <ExportModal
        isOpen={exportModalOpen}
        board={board}
        defaultTheme={theme}
        onClose={() => setExportModalOpen(false)}
      />

      <ImportExportModal
        isOpen={importExportOpen}
        board={board}
        onClose={() => setImportExportOpen(false)}
        onImportBoard={(imported) => {
          commitBoardChange(() => imported);
          setActiveView('board');
          showNotice(`Imported "${imported.title || 'Tier List'}"`);
        }}
      />

      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      {/* Quiet Toast Feedback */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1C202B] text-slate-900 dark:text-slate-100 text-xs font-medium shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
