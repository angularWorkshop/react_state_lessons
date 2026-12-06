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
      reducer(_state, _action: PayloadAction<Todo>) {
        // TODO: push the todo into state.items (Immer allows "mutations" here).
        //       A todo with an empty text must not be added.
      },
      prepare(text: string) {
        // TODO: trim the text; the id comes from nanoid(); completed is false
        return { payload: { id: 'todo', text, completed: true } };
      },
    },
    todoToggled(_state, _action: PayloadAction<string>) {
      // TODO: find the todo by id and flip `completed`; an unknown id changes nothing
    },
    todoRenamed(_state, _action: PayloadAction<{ id: string; text: string }>) {
      // TODO: set the trimmed text; a blank text keeps the old one
    },
    todoRemoved(_state, _action: PayloadAction<string>) {
      // TODO: remove the todo with this id
    },
    allToggled(_state) {
      // TODO: if every todo is completed, un-complete all of them; otherwise complete all.
      //       An empty list must stay the same object.
    },
    filterChanged(_state, _action: PayloadAction<TodosFilter>) {
      // TODO: save the filter
    },
    completedCleared(state) {
      // TODO: keep only unfinished todos. When nothing is completed the state must stay the same object.
      state.items = [...state.items];
    },
  },
  selectors: {
    selectTodos: (state) => state.items,
    selectFilter: (state) => state.filter,
    // TODO: number of unfinished todos
    selectRemainingCount: (_state) => 0,
    // TODO: is there at least one completed todo?
    selectHasCompleted: (_state) => true,
  },
});

export const { todoAdded, todoToggled, todoRenamed, todoRemoved, allToggled, filterChanged, completedCleared } =
  todosSlice.actions;
export const { selectTodos, selectFilter, selectRemainingCount, selectHasCompleted } = todosSlice.selectors;

// TODO: filter by the current filter with createSelector([selectTodos, selectFilter], (items, filter) => ...).
// Right now a NEW array is created on every call, so components re-render after any action.
export const selectVisibleTodos = (state: { todos: TodosState }): Todo[] => [...selectTodos(state)];

