import { create } from 'zustand';

export type Filter = 'all' | 'active' | 'done';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

export interface TaskState {
  tasks: Task[];
  filter: Filter;
  query: string;
  nextId: number;
  addTask: (title: string) => void;
  toggleTask: (id: number) => void;
  renameTask: (id: number, title: string) => void;
  removeTask: (id: number) => void;
  clearDone: () => void;
  setFilter: (filter: Filter) => void;
  setQuery: (query: string) => void;
}

export const useTaskStore = create<TaskState>()((set) => ({
  tasks: [],
  filter: 'all',
  query: '',
  nextId: 1,

  addTask: (title) => {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    set((state) => ({
      tasks: [...state.tasks, { id: state.nextId, title: trimmed, done: false }],
      nextId: state.nextId + 1,
    }));
  },

  toggleTask: (id) =>
    set((state) => ({
      tasks: state.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    })),

  renameTask: (id, title) => {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    set((state) => ({
      tasks: state.tasks.map((task) => (task.id === id ? { ...task, title: trimmed } : task)),
    }));
  },

  removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),

  clearDone: () => {
    // TODO: remove finished tasks. When nothing is done, subscribers must not be notified.
  },

  setFilter: (filter) => set({ filter }),

  setQuery: (query) => set({ query }),
}));

// TODO: a selector is a plain function next to the store.
// Apply the filter ('active' → not done, 'done' → done) and the query (trimmed, case-insensitive substring).
// When nothing is filtered out, return `state.tasks` itself, not a copy.
export function selectVisibleTasks(state: Pick<TaskState, 'tasks' | 'filter' | 'query'>): Task[] {
  return state.tasks;
}
