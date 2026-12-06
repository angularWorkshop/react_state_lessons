import { configureStore } from '@reduxjs/toolkit';

import { contactsApi } from '../services/contacts-api';

export function makeStore() {
  return configureStore({
    reducer: { [contactsApi.reducerPath]: contactsApi.reducer },
    middleware: (getDefault) => getDefault().concat(contactsApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
