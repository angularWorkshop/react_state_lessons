import { create } from 'zustand';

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

// TODO: every checklist on the page must get its OWN store.
// Right now there is one global store, and "creating" a checklist just adds items to it.
// Turn this into a real factory on top of createStore from 'zustand/vanilla':
// - each call returns a new store; initial titles follow the same rules as `add`, ids start at 1
// - store.getInitialState() of that store must contain these initial items
const sharedStore = create<ChecklistState>()((set) => ({
  items: [],
  nextId: 1,

  add: (title) =>
    set((state) => {
      const trimmed = title.trim();
      if (!trimmed) return state;
      if (state.items.some((item) => item.title.toLowerCase() === trimmed.toLowerCase())) return state;
      return { items: [...state.items, { id: state.nextId, title: trimmed, done: false }], nextId: state.nextId + 1 };
    }),

  toggle: (id) =>
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    })),

  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

  clearDone: () =>
    set((state) => (state.items.some((item) => item.done) ? { items: state.items.filter((item) => !item.done) } : state)),
}));

export function createChecklistStore(initialTitles: string[] = []) {
  for (const title of initialTitles) sharedStore.getState().add(title);
  return sharedStore;
}

export type ChecklistStore = ReturnType<typeof createChecklistStore>;
