import { combineSlices, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { createFakeDocumentsApi, type DocumentsApi } from '../api/documents-api';
import { addAutosaveListener } from '../features/autosave/autosave-listener';
import { autosaveSlice } from '../features/autosave/autosave-slice';
import { editorSlice } from '../features/editor/editor-slice';

const rootReducer = combineSlices(editorSlice, autosaveSlice);

export type RootState = ReturnType<typeof rootReducer>;

export interface ListenerExtra {
  api: DocumentsApi;
}

export interface StoreOptions {
  api?: DocumentsApi;
  preloadedState?: Partial<RootState>;
}

export function makeStore({ api = createFakeDocumentsApi(), preloadedState }: StoreOptions = {}) {
  // One listener middleware per store: listeners and their running effects are not shared between stores.
  const listenerMiddleware = createListenerMiddleware({ extra: { api } satisfies ListenerExtra });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    // prepend: listeners see actions before the thunk middleware and other custom middleware.
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

  addAutosaveListener(listenerMiddleware.startListening.withTypes<RootState, AppDispatch, ListenerExtra>());

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
