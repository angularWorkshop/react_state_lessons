import { create } from 'zustand';

import { fetchProducts, type Product } from '../api/products';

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
  // Not state: nobody renders these. They live in the store's closure.
  let controller: AbortController | null = null;
  let lastRequestId = 0;

  return {
    query: '',
    results: [],
    status: 'idle',
    error: null,

    search: async (rawQuery) => {
      const query = rawQuery.trim();
      // A new search always makes the previous request obsolete.
      controller?.abort();
      controller = null;
      const requestId = ++lastRequestId;

      if (!query) {
        set({ query: '', results: [], status: 'idle', error: null });
        return;
      }

      const current = new AbortController();
      controller = current;
      set({ query, status: 'loading', error: null });

      try {
        const results = await fetchProducts(query, current.signal);
        // A slower answer to an older query must not overwrite the newer one.
        if (requestId !== lastRequestId || current.signal.aborted) return;
        set({ results, status: 'success' });
      } catch (error) {
        // Aborting is our own decision, not a failure to show.
        if (current.signal.aborted || requestId !== lastRequestId) return;
        set({ status: 'error', error: error instanceof Error ? error.message : 'Unknown error', results: [] });
      } finally {
        if (controller === current) controller = null;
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
