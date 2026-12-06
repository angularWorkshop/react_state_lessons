import { createSelector, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export type TodosFilter = 'all' | 'active' | 'completed';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface TodosState {
  items: Todo[];
  filter: TodosFilter;
}

const initialState: TodosState = { items: [], filter: 'all' };

export const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    todoAdded: {
      // Immer lets us "mutate" the draft; RTK produces a new immutable state.
      reducer(state, action: PayloadAction<Todo>) {
        if (!action.payload.text) return;
        state.items.push(action.payload);
      },
      // prepare keeps the reducer pure: the random id and the trimming happen here.
      prepare(text: string) {
        return { payload: { id: nanoid(), text: text.trim(), completed: false } };
      },
    },
    todoToggled(state, action: PayloadAction<string>) {
      const todo = state.items.find((item) => item.id === action.payload);
      if (todo) todo.completed = !todo.completed;
    },
    todoRenamed(state, action: PayloadAction<{ id: string; text: string }>) {
      const text = action.payload.text.trim();
      const todo = state.items.find((item) => item.id === action.payload.id);
      if (todo && text) todo.text = text;
    },
    todoRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    allToggled(state) {
      if (state.items.length === 0) return;
      const next = !state.items.every((item) => item.completed);
      for (const item of state.items) item.completed = next;
    },
    filterChanged(state, action: PayloadAction<TodosFilter>) {
      state.filter = action.payload;
    },
    completedCleared(state) {
      if (!state.items.some((item) => item.completed)) return;
      state.items = state.items.filter((item) => !item.completed);
    },
  },
  selectors: {
    selectTodos: (state) => state.items,
    selectFilter: (state) => state.filter,
    selectRemainingCount: (state) => state.items.filter((item) => !item.completed).length,
    selectHasCompleted: (state) => state.items.some((item) => item.completed),
  },
});

export const { todoAdded, todoToggled, todoRenamed, todoRemoved, allToggled, filterChanged, completedCleared } =
  todosSlice.actions;
export const { selectTodos, selectFilter, selectRemainingCount, selectHasCompleted } = todosSlice.selectors;

// A filtered list is a new array, so it goes through createSelector (more on that in the selectors topic).
export const selectVisibleTodos = createSelector([selectTodos, selectFilter], (items, filter) => {
  if (filter === 'active') return items.filter((item) => !item.completed);
  if (filter === 'completed') return items.filter((item) => item.completed);
  return items;
});
