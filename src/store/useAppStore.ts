import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppTab, BoardUnit, Lang, SavedBoard } from '../types/tft';

export type RefSubTab = 'champions' | 'items' | 'traits' | 'odds';

interface AppState {
  lang: Lang;
  activeTab: AppTab;
  referenceSubTab: RefSubTab;
  inspectItemId: string | null;
  inspectChampId: string | null;
  setLang: (lang: Lang) => void;
  setActiveTab: (tab: AppTab) => void;
  setReferenceSubTab: (tab: RefSubTab) => void;
  setInspectItemId: (itemId: string | null) => void;
  setInspectChampId: (champId: string | null) => void;
  openItemDetail: (itemId: string) => void;
  openChampionDetail: (champId: string) => void;

  // Team Builder state
  boardUnits: BoardUnit[];
  benchChampions: (string | null)[]; // 9 bench slots
  builderLevel: number; // 1..10, default 8
  golemEmblems: string[]; // traitIds
  savedBoards: SavedBoard[];
  setBoardUnits: (units: BoardUnit[]) => void;
  setBuilderLevel: (level: number) => void;
  setGolemEmblems: (traitIds: string[]) => void;
  placeUnit: (championId: string, row: number, col: number) => void;
  quickAddUnit: (championId: string, preferredRow: number) => void;
  moveUnit: (fromRow: number, fromCol: number, toRow: number, toCol: number) => void;
  removeUnit: (row: number, col: number) => void;
  setBenchSlot: (index: number, championId: string | null) => void;
  addToBench: (championId: string) => void;
  moveBenchToBoard: (benchIndex: number, row: number, col: number) => void;
  moveBoardToBench: (fromRow: number, fromCol: number, benchIndex: number) => void;
  setUnitStars: (row: number, col: number, stars: 1 | 2 | 3 | 4) => void;
  addItemToUnit: (row: number, col: number, itemId: string) => void;
  removeItemFromUnit: (row: number, col: number, itemIndex: number) => void;
  clearBoard: () => void;
  saveCurrentBoard: (name: string, notes?: string) => void;
  deleteSavedBoard: (id: string) => void;
  loadBoardToBuilder: (units: BoardUnit[], golemEmblems?: string[]) => void;

  // Unlock Tracker in-game checklist
  unlockedIds: string[];
  toggleUnlocked: (championId: string) => void;
  resetUnlocked: () => void;

  // Augment Advisor state
  selectedAugmentIds: string[];
  toggleAugment: (augmentId: string) => void;
  clearAugments: () => void;

  // Flexible Emblem Solver state
  selectedEmblemTraitIds: string[];
  emblemMode: 'item' | 'golem';
  targetLevel: number; // 3..15 champion count in Flexible
  lockedChampionIds: string[];
  addFlexibleEmblem: (traitId: string) => void;
  toggleFlexibleEmblem: (traitId: string) => void;
  setFlexibleEmblemCount: (traitId: string, count: number) => void;
  removeFlexibleEmblemAt: (index: number) => void;
  clearFlexibleEmblems: () => void;
  setEmblemMode: (mode: 'item' | 'golem') => void;
  setTargetLevel: (level: number) => void;
  toggleLockedChampion: (championId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      lang: 'vi',
      activeTab: 'home',
      referenceSubTab: 'champions',
      inspectItemId: null,
      inspectChampId: null,
      setLang: (lang) => set({ lang }),
      setActiveTab: (activeTab) => set({ activeTab }),
      setReferenceSubTab: (referenceSubTab) => set({ referenceSubTab }),
      setInspectItemId: (inspectItemId) => set({ inspectItemId }),
      setInspectChampId: (inspectChampId) => set({ inspectChampId }),
      openItemDetail: (itemId) =>
        set({
          inspectItemId: itemId,
          inspectChampId: null,
          referenceSubTab: 'items',
          activeTab: 'reference',
        }),
      openChampionDetail: (champId) =>
        set({
          inspectChampId: champId,
          inspectItemId: null,
          referenceSubTab: 'items',
          activeTab: 'reference',
        }),

      boardUnits: [],
      benchChampions: Array(9).fill(null),
      builderLevel: 8,
      golemEmblems: [],
      savedBoards: [],

      setBoardUnits: (boardUnits) => set({ boardUnits }),
      setBuilderLevel: (builderLevel) => set({ builderLevel: Math.max(1, Math.min(10, builderLevel)) }),
      setGolemEmblems: (golemEmblems) => set({ golemEmblems }),

      placeUnit: (championId, row, col) =>
        set((state) => {
          const existingAtTarget = state.boardUnits.find((u) => u.row === row && u.col === col);
          const sameChampCount = state.boardUnits.filter((u) => u.championId === championId).length;
          if (sameChampCount >= 4 && existingAtTarget?.championId !== championId) {
            return state;
          }
          const filtered = state.boardUnits.filter((u) => !(u.row === row && u.col === col));
          return {
            boardUnits: [...filtered, { championId, row, col, stars: 2, items: [] }],
          };
        }),

      quickAddUnit: (championId, preferredRow) =>
        set((state) => {
          // Allow max 4 copies of the same champion on the board
          const sameChampCount = state.boardUnits.filter((u) => u.championId === championId).length;
          if (sameChampCount >= 4) return state;

          const occupied = new Set(state.boardUnits.map((u) => `${u.row}-${u.col}`));
          const rowOrder =
            preferredRow === 0
              ? [0, 1, 2, 3]
              : preferredRow === 1
                ? [1, 0, 2, 3]
                : [3, 2, 1, 0];
          // Frontline tanks fill center first; backline AD/AP fills corners first
          const colOrder =
            preferredRow === 3
              ? [0, 6, 1, 5, 2, 4, 3]
              : preferredRow === 1
                ? [1, 5, 2, 4, 3, 0, 6]
                : [3, 2, 4, 1, 5, 0, 6];

          for (const r of rowOrder) {
            for (const c of colOrder) {
              if (!occupied.has(`${r}-${c}`)) {
                return {
                  boardUnits: [...state.boardUnits, { championId, row: r, col: c, stars: 2, items: [] }],
                };
              }
            }
          }
          return state;
        }),

      setBenchSlot: (index, championId) =>
        set((state) => {
          const next = [...(state.benchChampions ?? Array(9).fill(null))];
          if (index >= 0 && index < 9) next[index] = championId;
          return { benchChampions: next };
        }),

      addToBench: (championId) =>
        set((state) => {
          const next = [...(state.benchChampions ?? Array(9).fill(null))];
          const emptyIdx = next.findIndex((s) => !s);
          if (emptyIdx === -1) return state;
          next[emptyIdx] = championId;
          return { benchChampions: next };
        }),

      moveBenchToBoard: (benchIndex, row, col) =>
        set((state) => {
          const bench = [...(state.benchChampions ?? Array(9).fill(null))];
          const champId = bench[benchIndex];
          if (!champId) return state;
          const existing = state.boardUnits.find((u) => u.row === row && u.col === col);
          bench[benchIndex] = existing ? existing.championId : null;
          const filtered = state.boardUnits.filter((u) => !(u.row === row && u.col === col));
          return {
            benchChampions: bench,
            boardUnits: [...filtered, { championId: champId, row, col, stars: 2, items: [] }],
          };
        }),

      moveBoardToBench: (fromRow, fromCol, benchIndex) =>
        set((state) => {
          const moving = state.boardUnits.find((u) => u.row === fromRow && u.col === fromCol);
          if (!moving) return state;
          const bench = [...(state.benchChampions ?? Array(9).fill(null))];
          const existingBenchChamp = bench[benchIndex];
          bench[benchIndex] = moving.championId;
          const rest = state.boardUnits.filter((u) => !(u.row === fromRow && u.col === fromCol));
          if (existingBenchChamp) {
            rest.push({ championId: existingBenchChamp, row: fromRow, col: fromCol, stars: 2, items: [] });
          }
          return {
            benchChampions: bench,
            boardUnits: rest,
          };
        }),

      moveUnit: (fromRow, fromCol, toRow, toCol) =>
        set((state) => {
          if (fromRow === toRow && fromCol === toCol) return state;
          const moving = state.boardUnits.find((u) => u.row === fromRow && u.col === fromCol);
          if (!moving) return state;
          const target = state.boardUnits.find((u) => u.row === toRow && u.col === toCol);
          const next = state.boardUnits.map((u) => {
            if (u.row === fromRow && u.col === fromCol) {
              return { ...u, row: toRow, col: toCol };
            }
            if (target && u.row === toRow && u.col === toCol) {
              return { ...u, row: fromRow, col: fromCol };
            }
            return u;
          });
          return { boardUnits: next };
        }),

      removeUnit: (row, col) =>
        set((state) => ({
          boardUnits: state.boardUnits.filter((u) => !(u.row === row && u.col === col)),
        })),

      setUnitStars: (row, col, stars) =>
        set((state) => ({
          boardUnits: state.boardUnits.map((u) =>
            u.row === row && u.col === col ? { ...u, stars } : u
          ),
        })),

      addItemToUnit: (row, col, itemId) =>
        set((state) => ({
          boardUnits: state.boardUnits.map((u) => {
            if (u.row !== row || u.col !== col) return u;
            if (u.items.length >= 3) return u;
            return { ...u, items: [...u.items, itemId] };
          }),
        })),

      removeItemFromUnit: (row, col, itemIndex) =>
        set((state) => ({
          boardUnits: state.boardUnits.map((u) => {
            if (u.row !== row || u.col !== col) return u;
            return { ...u, items: u.items.filter((_, idx) => idx !== itemIndex) };
          }),
        })),

      clearBoard: () => set({ boardUnits: [], benchChampions: Array(9).fill(null), golemEmblems: [] }),

      saveCurrentBoard: (name, notes) => {
        const { boardUnits, golemEmblems, savedBoards } = get();
        if (boardUnits.length === 0) return;
        const newBoard: SavedBoard = {
          id: `board_${Date.now()}`,
          name: name.trim() || `Board #${savedBoards.length + 1}`,
          notes,
          units: boardUnits,
          golemEmblems,
          updatedAt: Date.now(),
        };
        set({ savedBoards: [newBoard, ...savedBoards] });
      },

      deleteSavedBoard: (id) =>
        set((state) => ({
          savedBoards: state.savedBoards.filter((b) => b.id !== id),
        })),

      loadBoardToBuilder: (units, golemEmblems = []) =>
        set({
          boardUnits: units.map((u) => ({ ...u, items: [...u.items] })),
          golemEmblems: [...golemEmblems],
          activeTab: 'builder',
        }),

      unlockedIds: [],
      toggleUnlocked: (championId) =>
        set((state) => ({
          unlockedIds: state.unlockedIds.includes(championId)
            ? state.unlockedIds.filter((id) => id !== championId)
            : [...state.unlockedIds, championId],
        })),
      resetUnlocked: () => set({ unlockedIds: [] }),

      selectedAugmentIds: [],
      toggleAugment: (augmentId) =>
        set((state) => {
          if (state.selectedAugmentIds.includes(augmentId)) {
            return {
              selectedAugmentIds: state.selectedAugmentIds.filter((id) => id !== augmentId),
            };
          }
          if (state.selectedAugmentIds.length >= 3) return state;
          return { selectedAugmentIds: [...state.selectedAugmentIds, augmentId] };
        }),
      clearAugments: () => set({ selectedAugmentIds: [] }),

      selectedEmblemTraitIds: [],
      emblemMode: 'item',
      targetLevel: 8,
      lockedChampionIds: [],

      addFlexibleEmblem: (traitId) =>
        set((state) => {
          if (state.selectedEmblemTraitIds.length >= 12) return state;
          return {
            selectedEmblemTraitIds: [...state.selectedEmblemTraitIds, traitId],
          };
        }),
      toggleFlexibleEmblem: (traitId) =>
        set((state) => {
          if (state.selectedEmblemTraitIds.includes(traitId)) {
            return {
              selectedEmblemTraitIds: state.selectedEmblemTraitIds.filter((id) => id !== traitId),
            };
          }
          if (state.selectedEmblemTraitIds.length >= 12) return state;
          return {
            selectedEmblemTraitIds: [...state.selectedEmblemTraitIds, traitId],
          };
        }),
      setFlexibleEmblemCount: (traitId, rawCount) =>
        set((state) => {
          const others = state.selectedEmblemTraitIds.filter((id) => id !== traitId);
          const maxAllowed = Math.max(0, 12 - others.length);
          const count = Math.max(0, Math.min(rawCount, maxAllowed));
          if (count === 0) {
            return { selectedEmblemTraitIds: others };
          }
          // Preserve first occurrence position if already present
          const firstIdx = state.selectedEmblemTraitIds.indexOf(traitId);
          const copies = Array.from({ length: count }, () => traitId);
          if (firstIdx === -1) {
            return { selectedEmblemTraitIds: [...others, ...copies] };
          }
          // Rebuild maintaining unique order
          const uniqueOrder: string[] = [];
          for (const id of state.selectedEmblemTraitIds) {
            if (!uniqueOrder.includes(id)) uniqueOrder.push(id);
          }
          const next: string[] = [];
          for (const id of uniqueOrder) {
            if (id === traitId) {
              next.push(...copies);
            } else {
              next.push(...state.selectedEmblemTraitIds.filter((x) => x === id));
            }
          }
          return { selectedEmblemTraitIds: next };
        }),
      removeFlexibleEmblemAt: (index) =>
        set((state) => ({
          selectedEmblemTraitIds: state.selectedEmblemTraitIds.filter((_, i) => i !== index),
        })),
      clearFlexibleEmblems: () => set({ selectedEmblemTraitIds: [], lockedChampionIds: [] }),
      setEmblemMode: (emblemMode) => set({ emblemMode }),
      setTargetLevel: (targetLevel) =>
        set({ targetLevel: Math.max(3, Math.min(15, Math.round(targetLevel) || 8)) }),
      toggleLockedChampion: (championId) =>
        set((state) => ({
          lockedChampionIds: state.lockedChampionIds.includes(championId)
            ? state.lockedChampionIds.filter((id) => id !== championId)
            : state.lockedChampionIds.length >= 3
              ? state.lockedChampionIds
              : [...state.lockedChampionIds, championId],
        })),
    }),
    {
      name: 'tft-set19-trainer-v1',
      partialize: (state) => ({
        lang: state.lang,
        activeTab: state.activeTab,
        referenceSubTab: state.referenceSubTab,
        boardUnits: state.boardUnits,
        benchChampions: state.benchChampions,
        builderLevel: state.builderLevel,
        golemEmblems: state.golemEmblems,
        savedBoards: state.savedBoards,
        unlockedIds: state.unlockedIds,
        selectedAugmentIds: state.selectedAugmentIds,
        selectedEmblemTraitIds: state.selectedEmblemTraitIds,
        emblemMode: state.emblemMode,
        targetLevel: state.targetLevel,
        lockedChampionIds: state.lockedChampionIds,
      }),
    }
  )
);
