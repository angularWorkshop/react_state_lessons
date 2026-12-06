// TODO: the URL is the only source of truth for the catalog params.
// - broken or non-canonical links are rewritten once, without a new history entry;
// - a filter or sort change sends the user back to page 1;
// - update() must not lose changes when it is called twice in one handler, and must keep its identity.
import { type CatalogParams, parseCatalogParams, serializeCatalogParams } from './catalog-params';
import { navigate, type NavigateOptions, useLocationSearch } from './location-store';

export type UpdateCatalogParams = (patch: Partial<CatalogParams>, options?: NavigateOptions) => void;

export function useCatalogParams(): [CatalogParams, UpdateCatalogParams] {
  const search = useLocationSearch();
  const params = parseCatalogParams(search);

  const update: UpdateCatalogParams = (patch, options) => {
    navigate(serializeCatalogParams({ ...params, ...patch }), options);
  };

  return [params, update];
}
