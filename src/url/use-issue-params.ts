// TODO: finish the URL hook.
// - A broken or non-canonical link must be rewritten without a new history entry.
// - A change of a filter, the sort or the search starts again from page 1.
// - Two updates in one handler must not overwrite each other, and `update` should keep one reference.
import { useMemo } from 'react';

import { parseIssueParams, serializeIssueParams, type IssueParams } from './issue-params';
import { navigate, useLocationSearch, type NavigateOptions } from './location-store';

export type UpdateIssueParams = (patch: Partial<IssueParams>, options?: NavigateOptions) => void;

export function useIssueParams(): [IssueParams, UpdateIssueParams] {
  const search = useLocationSearch();
  const params = useMemo(() => parseIssueParams(search), [search]);

  const update: UpdateIssueParams = (patch, options) => {
    navigate(serializeIssueParams({ ...params, ...patch }), options);
  };

  return [params, update];
}
