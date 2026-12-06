import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Project {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  estimate: number;
  done: boolean;
}

export const PROJECTS: Project[] = [
  { id: 'web', name: 'Website' },
  { id: 'app', name: 'Mobile app' },
  { id: 'ops', name: 'Infra' },
];

export const INITIAL_TASKS: Task[] = [
  { id: 't1', projectId: 'web', title: 'Landing page', estimate: 5, done: false },
  { id: 't2', projectId: 'web', title: 'Pricing table', estimate: 3, done: true },
  { id: 't3', projectId: 'app', title: 'Login screen', estimate: 8, done: false },
  { id: 't4', projectId: 'web', title: 'Contact form', estimate: 2, done: false },
  { id: 't5', projectId: 'app', title: 'Push notifications', estimate: 13, done: false },
];

export interface TasksState {
  items: Task[];
}

const initialState: TasksState = { items: INITIAL_TASKS };

export const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    taskToggled(state, action: PayloadAction<string>) {
      const task = state.items.find((item) => item.id === action.payload);
      if (task) task.done = !task.done;
    },
    taskAdded: {
      reducer(state, action: PayloadAction<Task>) {
        if (action.payload.title) state.items.push(action.payload);
      },
      prepare(input: { projectId: string; title: string; estimate: number }) {
        return { payload: { ...input, id: nanoid(), title: input.title.trim(), done: false } };
      },
    },
  },
});

export const { taskToggled, taskAdded } = tasksSlice.actions;
