import { memo, type ReactElement } from 'react';

import { CITIES, MAX_RESULTS } from '../data/cities';

interface ResultsListProps {
  query: string;
}

// memo is what makes useDeferredValue pay off: during the urgent render the list gets
// the old query and skips rendering; the filtering runs only in the deferred render.
export const ResultsList = memo(function ResultsList({ query }: ResultsListProps): ReactElement {
  const needle = query.trim().toLowerCase();
  const matches = needle ? CITIES.filter((city) => city.toLowerCase().includes(needle)) : CITIES;

  if (matches.length === 0) {
    return <p>No cities match “{query.trim()}”</p>;
  }

  return (
    <>
      <p className="muted" data-testid="count">
        Showing {Math.min(matches.length, MAX_RESULTS)} of {matches.length}
      </p>
      <ul aria-label="Cities">
        {matches.slice(0, MAX_RESULTS).map((city) => (
          <li key={city}>{city}</li>
        ))}
      </ul>
    </>
  );
});
