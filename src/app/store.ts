import { configureStore } from '@reduxjs/toolkit';

import { tasksApi } from '../services/tasks-api';

export function makeStore() {
  return configureStore({
    reducer: { [tasksApi.reducerPath]: tasksApi.reducer },
    middleware: (getDefault) => getDefault().concat(tasksApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
