import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { createFakeShopApi, type ShopApi } from '../api/shop-api';
import { cartSlice } from '../features/cart/cart-slice';
import { catalogSlice } from '../features/catalog/catalog-slice';

const rootReducer = combineSlices(catalogSlice, cartSlice);

export type RootState = ReturnType<typeof rootReducer>;

export interface StoreOptions {
  api?: ShopApi;
  preloadedState?: Partial<RootState>;
}

export function makeStore({ api = createFakeShopApi(), preloadedState }: StoreOptions = {}) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: { api } } }),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
