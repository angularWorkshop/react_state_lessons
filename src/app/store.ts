import { combineSlices, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { createFakeNotesApi, type NotesApi } from '../api/notes-api';
import { addNotesListeners } from '../features/notes/notes-listeners';
import { notesSlice } from '../features/notes/notes-slice';

const rootReducer = combineSlices(notesSlice);

export type RootState = ReturnType<typeof rootReducer>;

export interface ListenerExtra {
  api: NotesApi;
}

export interface StoreOptions {
  api?: NotesApi;
  preloadedState?: Partial<RootState>;
}

export function makeStore({ api = createFakeNotesApi(), preloadedState }: StoreOptions = {}) {
  const listenerMiddleware = createListenerMiddleware({ extra: { api } satisfies ListenerExtra });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

  addNotesListeners(listenerMiddleware.startListening.withTypes<RootState, AppDispatch, ListenerExtra>());

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
