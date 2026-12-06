import type { ReactElement } from 'react';

import { useAppSelector } from '../../app/hooks';

export function DetailsPanel(): ReactElement | null {
  const { selectedId, entities, loadingIds } = useAppSelector((state) => state.details);
  if (selectedId === null) return null;

  const details = entities[selectedId];
  return (
    <aside aria-label="Details">
      {loadingIds.includes(selectedId) && <p className="muted">Loading details…</p>}
      {details && (
        <p>
          {details.description} · {details.openIssues} open issues
        </p>
      )}
    </aside>
  );
}
