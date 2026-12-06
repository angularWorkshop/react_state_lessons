import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { tasksSlice } from '../features/tasks/tasks-slice';
import { uiSlice } from '../features/ui/ui-slice';

const rootReducer = combineSlices(tasksSlice, uiSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
