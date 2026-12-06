import { recipesApi } from '../api/recipes';

// TODO: describe each query once with queryOptions: key, request and staleTime: 60_000.
//   list():     ['recipes', 'list']
//   detail(id): ['recipes', 'detail', id]
// The same object goes to useQuery, to the prefetch and to the "load before navigating" call.
export const recipeQueries = {
  all: () => ['recipes'] as const,

  list: () => ({
    queryKey: ['recipes', 'list'] as const,
    queryFn: () => recipesApi.list(),
    staleTime: 0,
  }),

  detail: (id: number) => ({
    queryKey: ['recipes', 'detail', id] as const,
    queryFn: () => recipesApi.detail(id),
    staleTime: 0,
  }),
};
