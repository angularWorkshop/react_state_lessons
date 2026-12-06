import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';

import { makeStore, type AppStore, type RootState } from '../app/store';

export interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries' | 'wrapper'> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

// TODO: render `ui` inside <Provider> from react-redux and return { store, ...renderResult }.
//  - the store is `options.store` if given, otherwise makeStore(options.preloadedState);
//  - wrap through the `wrapper` render option, so that rerender(newUi) stays inside the Provider;
//  - all other options (container, baseElement, ...) go to render() as they are.
export function renderWithProviders(ui: ReactElement, options: ExtendedRenderOptions = {}) {
  void options;
  const store = makeStore();
  return { store, ...render(ui) };
}
