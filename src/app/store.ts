import { combineSlices, configureStore } from '@reduxjs/toolkit';

import type { DocumentsApi } from '../api/documents-api';
import { autosaveSlice } from '../features/autosave/autosave-slice';
import { editorSlice } from '../features/editor/editor-slice';

const rootReducer = combineSlices(editorSlice, autosaveSlice);

export type RootState = ReturnType<typeof rootReducer>;

// What the listener effects receive as `listenerApi.extra`.
export interface ListenerExtra {
  api: DocumentsApi;
}

export interface StoreOptions {
  api?: DocumentsApi;
  preloadedState?: Partial<RootState>;
}

// TODO: wire the listener middleware into this factory.
//  - default `api` is `createFakeDocumentsApi()` from '../api/documents-api';
//  - create the listener middleware inside the factory (not at module level), with `extra: { api }`;
//  - add its `.middleware` with `getDefaultMiddleware().prepend(...)`;
//  - register the autosave listener: `addAutosaveListener(listenerMiddleware.startListening.withTypes<RootState, AppDispatch, ListenerExtra>())`.
export function makeStore({ preloadedState }: StoreOptions = {}) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
