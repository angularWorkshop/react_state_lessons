import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { detailsSlice } from '../features/details/details-slice';
import { searchSlice } from '../features/search/search-slice';

const rootReducer = combineSlices(searchSlice, detailsSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
