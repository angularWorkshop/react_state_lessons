import { useCallback, useEffect, useMemo } from 'react';

import { parseIssueParams, serializeIssueParams, type IssueParams } from './issue-params';
import { navigate, useLocationSearch, type NavigateOptions } from './location-store';

export type UpdateIssueParams = (patch: Partial<IssueParams>, options?: NavigateOptions) => void;

const FILTER_KEYS = ['status', 'priority', 'q', 'sort'] as const;

/** The URL is the only copy of the params: nothing is kept in React state. */
export function useIssueParams(): [IssueParams, UpdateIssueParams] {
  const search = useLocationSearch();
  const params = useMemo(() => parseIssueParams(search), [search]);

  // A broken or non-canonical link is rewritten in place: replace, because the user did nothing.
  useEffect(() => {
    const canonical = serializeIssueParams(params, search);
    if (canonical !== search) navigate(canonical, { replace: true });
  }, [params, search]);

  const update = useCallback<UpdateIssueParams>((patch, options) => {
    // Read the URL now, not params from the last render: two updates in a row must not overwrite each other.
    const current = parseIssueParams(window.location.search);
    const next: IssueParams = { ...current, ...patch };
    const filtersChanged = FILTER_KEYS.some((key) => key in patch && patch[key] !== current[key]);
    // Page 3 of "all" means nothing for "open": a new filter starts from the first page.
    if (filtersChanged && patch.page === undefined) next.page = 1;
    navigate(serializeIssueParams(next, window.location.search), options);
  }, []);

  return [params, update];
}
