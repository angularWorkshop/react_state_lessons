import { configureStore } from '@reduxjs/toolkit';

import { shoppingApi } from '../services/shopping-api';

export function makeStore() {
  return configureStore({
    reducer: { [shoppingApi.reducerPath]: shoppingApi.reducer },
    middleware: (getDefault) => getDefault().concat(shoppingApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
