import type { ReactElement } from 'react';

import { useTaskStore, type Filter } from '../store/task-store';

const FILTERS: Filter[] = ['all', 'active', 'done'];

export function FilterBar(): ReactElement {
  // Separate primitive selectors: the component ignores changes in `tasks`.
  const filter = useTaskStore((state) => state.filter);
  const query = useTaskStore((state) => state.query);
  const setFilter = useTaskStore((state) => state.setFilter);
  const setQuery = useTaskStore((state) => state.setQuery);

  return (
    <div className="row">
      <div className="row" role="group" aria-label="Filter">
        {FILTERS.map((value) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {value}
          </button>
        ))}
      </div>
      <input aria-label="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
    </div>
  );
}
