import { create } from 'zustand';

import { fetchProducts, type Product } from '../api/products';

// TODO (find and fix): see the note in src/api/products.ts.

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SearchState {
  query: string;
  results: Product[];
  status: Status;
  error: string | null;
  search: (query: string) => Promise<void>;
  retry: () => Promise<void>;
  cancel: () => void;
}

export const useSearchStore = create<SearchState>()((set, get) => {
  let controller: AbortController | null = null;

  return {
    query: '',
    results: [],
    status: 'idle',
    error: null,

    search: async (rawQuery) => {
      const query = rawQuery.trim();
      if (!query) {
        set({ query: '', results: [], status: 'idle', error: null });
        return;
      }

      controller = new AbortController();
      set({ query, status: 'loading', error: null });

      try {
        const results = await fetchProducts(query, controller.signal);
        set({ results, status: 'success' });
      } catch (error) {
        set({ status: 'error', error: error instanceof Error ? error.message : 'Unknown error', results: [] });
      }
    },

    retry: () => get().search(get().query),

    cancel: () => {
      if (get().status !== 'loading') return;
      controller?.abort();
      controller = null;
      set({ status: 'idle' });
    },
  };
});
