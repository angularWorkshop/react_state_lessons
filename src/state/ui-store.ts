// TODO: finish the client-state store.
// - Calls that change nothing must not notify subscribers; selecting must not create duplicates.
// - Drafts: save, discard, and forget everything about deleted issues (selection, drafts, open editor).
// - Only drafts should survive a reload (sessionStorage, key "issue-drafts").
// - useSelectedAmong(ids) should count only rows that exist right now.
import { create } from 'zustand';

import type { IssueFormValues } from '../forms/form-values';

interface UiState {
  selectedIds: number[];
  editingId: number | null;
  drafts: Record<number, IssueFormValues>;

  toggleSelected(id: number): void;
  selectMany(ids: readonly number[]): void;
  deselect(ids: readonly number[]): void;
  clearSelection(): void;
  startEditing(id: number): void;
  stopEditing(): void;
  saveDraft(id: number, values: IssueFormValues): void;
  discardDraft(id: number): void;
  /** The issues are gone for good: drop every trace of them from client state. */
  forgetIssues(ids: readonly number[]): void;
}

export const useUiStore = create<UiState>()((set) => ({
  selectedIds: [],
  editingId: null,
  drafts: {},

  toggleSelected: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((item) => item !== id)
        : [...state.selectedIds, id],
    })),
  selectMany: (ids) => set((state) => ({ selectedIds: [...state.selectedIds, ...ids] })),
  deselect: (ids) => set((state) => ({ selectedIds: state.selectedIds.filter((id) => !ids.includes(id)) })),
  clearSelection: () => set({ selectedIds: [] }),
  startEditing: (id) => set({ editingId: id }),
  stopEditing: () => set({ editingId: null }),
  saveDraft: () => {
    // TODO
  },
  discardDraft: () => {
    // TODO
  },
  forgetIssues: () => {
    // TODO
  },
}));

export const useIsSelected = (id: number): boolean => useUiStore((state) => state.selectedIds.includes(id));

export const useHasDraft = (id: number): boolean => useUiStore((state) => id in state.drafts);

export const useSelectedAmong = (ids: readonly number[]): number[] => {
  void ids;
  return useUiStore((state) => state.selectedIds);
};
