import { configureStore } from '@reduxjs/toolkit';

import { teamApi } from '../services/team-api';

export function makeStore() {
  return configureStore({
    reducer: { [teamApi.reducerPath]: teamApi.reducer },
    middleware: (getDefault) => getDefault().concat(teamApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
