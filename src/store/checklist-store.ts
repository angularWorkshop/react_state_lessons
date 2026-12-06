import { createStore } from 'zustand/vanilla';

export interface ChecklistItem {
  id: number;
  title: string;
  done: boolean;
}

export interface ChecklistState {
  items: ChecklistItem[];
  nextId: number;
  add: (title: string) => void;
  toggle: (id: number) => void;
  remove: (id: number) => void;
  clearDone: () => void;
}

function appendItem(items: ChecklistItem[], nextId: number, title: string): ChecklistItem[] | null {
  const trimmed = title.trim();
  if (!trimmed) return null;
  if (items.some((item) => item.title.toLowerCase() === trimmed.toLowerCase())) return null;
  return [...items, { id: nextId, title: trimmed, done: false }];
}

// A factory, not a singleton: every call returns a brand new store with its own state and its own ids.
export function createChecklistStore(initialTitles: string[] = []) {
  let items: ChecklistItem[] = [];
  let nextId = 1;
  for (const title of initialTitles) {
    const next = appendItem(items, nextId, title);
    if (next) {
      items = next;
      nextId += 1;
    }
  }

  return createStore<ChecklistState>()((set) => ({
    items,
    nextId,

    add: (title) =>
      set((state) => {
        const next = appendItem(state.items, state.nextId, title);
        return next ? { items: next, nextId: state.nextId + 1 } : state;
      }),

    toggle: (id) =>
      set((state) => ({
        items: state.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
      })),

    remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

    clearDone: () =>
      set((state) => (state.items.some((item) => item.done) ? { items: state.items.filter((item) => !item.done) } : state)),
  }));
}

export type ChecklistStore = ReturnType<typeof createChecklistStore>;
