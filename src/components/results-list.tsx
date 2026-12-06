// TODO: filter the cities (case-insensitive, trimmed query), show at most MAX_RESULTS,
// and make the list skip renders when its query did not change.
import type { ReactElement } from 'react';

import { CITIES, MAX_RESULTS } from '../data/cities';

interface ResultsListProps {
  query: string;
}

export function ResultsList({ query }: ResultsListProps): ReactElement {
  void query;
  const matches = CITIES;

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
}
