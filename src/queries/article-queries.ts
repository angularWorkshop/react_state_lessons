import { useQuery } from '@tanstack/react-query';

import { articleKeys, articlesApi } from '../api/articles';

// TODO: one description of "page N" (key, request, staleTime: 30_000) shared by the hook
// and by the prefetch, so a prefetched page is exactly what the hook looks for.
export function articlePageQuery(page: number) {
  return {
    queryKey: articleKeys.page(page),
    queryFn: () => articlesApi.fetchPage(page),
  };
}

// TODO:
//   - keep the previous page on screen while the next one loads;
//   - once the real page is on screen, prefetch the next one with queryClient.query(...)
//     (a failed prefetch must not throw). Do not prefetch past the last page and do not
//     compute "the next page" from placeholder data.
export function useArticlesPage(page: number) {
  return useQuery(articlePageQuery(page));
}
