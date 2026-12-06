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

  clearDone: () =>
    set((state) => {
      // Nothing to clear: return the same state, subscribers are not notified.
      if (!state.tasks.some((task) => task.done)) return state;
      return { tasks: state.tasks.filter((task) => !task.done) };
    }),

  setFilter: (filter) => set({ filter }),

  setQuery: (query) => set({ query }),
}));

// Selectors are plain functions: easy to test and to reuse.
export function selectVisibleTasks(state: Pick<TaskState, 'tasks' | 'filter' | 'query'>): Task[] {
  const query = state.query.trim().toLowerCase();
  if (state.filter === 'all' && !query) return state.tasks;
  return state.tasks.filter((task) => {
    if (state.filter === 'active' && task.done) return false;
    if (state.filter === 'done' && !task.done) return false;
    return !query || task.title.toLowerCase().includes(query);
  });
}
