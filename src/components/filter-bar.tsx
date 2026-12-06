import type { ReactElement } from 'react';

import { useTaskStore, type Filter } from '../store/task-store';

const FILTERS: Filter[] = ['all', 'active', 'done'];

export function FilterBar(): ReactElement {
  // TODO: this subscribes to the WHOLE store, so the bar re-renders on every task change.
  // Select only what the bar renders and calls.
  const { filter, query, setFilter, setQuery } = useTaskStore();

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
