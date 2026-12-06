import { configureStore } from '@reduxjs/toolkit';

import { feedApi } from '../services/feed-api';

export function makeStore() {
  return configureStore({
    reducer: { [feedApi.reducerPath]: feedApi.reducer },
    middleware: (getDefault) => getDefault().concat(feedApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
