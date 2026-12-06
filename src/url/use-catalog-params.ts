import { useCallback, useEffect, useMemo } from 'react';

import { type CatalogParams, parseCatalogParams, serializeCatalogParams } from './catalog-params';
import { navigate, type NavigateOptions, useLocationSearch } from './location-store';

export type UpdateCatalogParams = (patch: Partial<CatalogParams>, options?: NavigateOptions) => void;

const FILTER_KEYS = ['category', 'inStock', 'sort'] as const;

export function useCatalogParams(): [CatalogParams, UpdateCatalogParams] {
  const search = useLocationSearch();
  const params = useMemo(() => parseCatalogParams(search), [search]);

  // A hand-edited or outdated link (?page=abc, ?page=1, ?sort=zzz) is rewritten to the canonical form.
  // replace: the user did not do anything, so there must be no new history entry.
  useEffect(() => {
    const canonical = serializeCatalogParams(params, search);
    if (canonical !== search) {
      navigate(canonical, { replace: true });
    }
  }, [params, search]);

  const update = useCallback<UpdateCatalogParams>((patch, options) => {
    // Read the URL right now, not the params from the last render:
    // two updates in one handler must not overwrite each other.
    const current = parseCatalogParams(window.location.search);
    const next: CatalogParams = { ...current, ...patch };
    const filtersChanged = FILTER_KEYS.some((key) => key in patch && patch[key] !== current[key]);
    if (filtersChanged && patch.page === undefined) {
      next.page = 1;
    }
    navigate(serializeCatalogParams(next, window.location.search), options);
  }, []);

  return [params, update];
}
