import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';

import type { IssueFormValues } from '../forms/form-values';

// Client state only: what the user selected, which issue is open, unsaved edits.
// The issues themselves live in the TanStack Query cache and are never copied here.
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

const withoutKeys = <T>(record: Record<number, T>, ids: readonly number[]): Record<number, T> =>
  Object.fromEntries(Object.entries(record).filter(([key]) => !ids.includes(Number(key))));

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      selectedIds: [],
      editingId: null,
      drafts: {},

      toggleSelected: (id) =>
        set((state) => ({
          selectedIds: state.selectedIds.includes(id)
            ? state.selectedIds.filter((item) => item !== id)
            : [...state.selectedIds, id],
        })),

      // No-op calls return the same state, so nobody is notified.
      selectMany: (ids) =>
        set((state) => {
          const added = ids.filter((id) => !state.selectedIds.includes(id));
          return added.length === 0 ? state : { selectedIds: [...state.selectedIds, ...added] };
        }),

      deselect: (ids) =>
        set((state) =>
          state.selectedIds.some((id) => ids.includes(id))
            ? { selectedIds: state.selectedIds.filter((id) => !ids.includes(id)) }
            : state,
        ),

      clearSelection: () => set((state) => (state.selectedIds.length === 0 ? state : { selectedIds: [] })),

      startEditing: (id) => set({ editingId: id }),
      stopEditing: () => set({ editingId: null }),

      saveDraft: (id, values) => set((state) => ({ drafts: { ...state.drafts, [id]: values } })),

      discardDraft: (id) => set((state) => (id in state.drafts ? { drafts: withoutKeys(state.drafts, [id]) } : state)),

      forgetIssues: (ids) =>
        set((state) => ({
          selectedIds: state.selectedIds.filter((id) => !ids.includes(id)),
          drafts: withoutKeys(state.drafts, ids),
          editingId: state.editingId !== null && ids.includes(state.editingId) ? null : state.editingId,
        })),
    }),
    {
      name: 'issue-drafts',
      storage: createJSONStorage(() => sessionStorage),
      // Drafts survive a reload. A selection or an open editor after a reload would only confuse.
      partialize: (state) => ({ drafts: state.drafts }),
    },
  ),
);

export const useIsSelected = (id: number): boolean => useUiStore((state) => state.selectedIds.includes(id));

export const useHasDraft = (id: number): boolean => useUiStore((state) => id in state.drafts);

/** Selected ids that exist in `ids`, in the order of `ids`. A new array every time, hence useShallow. */
export const useSelectedAmong = (ids: readonly number[]): number[] =>
  useUiStore(useShallow((state) => ids.filter((id) => state.selectedIds.includes(id))));
