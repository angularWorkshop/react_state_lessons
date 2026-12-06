import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { ticketsSlice } from '../features/tickets/tickets-slice';

const rootReducer = combineSlices(ticketsSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
