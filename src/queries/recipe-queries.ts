import { queryOptions } from '@tanstack/react-query';

import { recipesApi } from '../api/recipes';

// Key, request and freshness in one place. The same object goes to useQuery,
// to the prefetch on hover and to the "load before navigating" call,
// and the key carries the data type: getQueryData(recipeQueries.detail(1).queryKey) is Recipe | undefined.
export const recipeQueries = {
  all: () => ['recipes'] as const,

  list: () =>
    queryOptions({
      queryKey: [...recipeQueries.all(), 'list'],
      queryFn: () => recipesApi.list(),
      staleTime: 60_000,
    }),

  detail: (id: number) =>
    queryOptions({
      queryKey: [...recipeQueries.all(), 'detail', id],
      queryFn: () => recipesApi.detail(id),
      staleTime: 60_000,
    }),
};
