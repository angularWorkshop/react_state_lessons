import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { articleKeys, articlesApi } from '../api/articles';

// One description of "page N" for both the hook and the prefetch:
// the same key, the same request, the same freshness.
export function articlePageQuery(page: number) {
  return {
    queryKey: articleKeys.page(page),
    queryFn: () => articlesApi.fetchPage(page),
    staleTime: 30_000,
  };
}

export function useArticlesPage(page: number) {
  const queryClient = useQueryClient();
  const query = useQuery({ ...articlePageQuery(page), placeholderData: keepPreviousData });
  const { data, isPlaceholderData } = query;

  useEffect(() => {
    // While the placeholder is on screen, `data` belongs to another page: page + 1 computed
    // from it would be wrong. Wait for the real page.
    if (!data || isPlaceholderData || page >= data.totalPages) return;
    // Fresh data is returned from the cache, a running request is reused,
    // and a failed prefetch is not an error for the user.
    queryClient.query(articlePageQuery(page + 1)).catch(() => undefined);
  }, [data, isPlaceholderData, page, queryClient]);

  return query;
}
