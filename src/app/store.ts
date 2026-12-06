import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { cartSlice } from '../features/cart/cart-slice';
import { catalogSlice } from '../features/catalog/catalog-slice';

const rootReducer = combineSlices(catalogSlice, cartSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
