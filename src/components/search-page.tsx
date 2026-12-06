// TODO: keep typing fast. The list should render from a deferred copy of the input,
// and the results container should say when it shows a stale list (aria-busy).
// Enter commits the query, Escape clears it.
import type { ReactElement } from 'react';

import { useUrlSearch } from '../search/use-url-search';
import { ResultsList } from './results-list';

export function SearchPage(): ReactElement {
  const { input, setInput, clear } = useUrlSearch();

  return (
    <section>
      <div className="row">
        <input aria-label="Search cities" value={input} onChange={(event) => setInput(event.target.value)} />
        <button onClick={clear} disabled={input === ''}>
          Clear
        </button>
      </div>
      <div data-testid="results">
        <ResultsList query={input} />
      </div>
    </section>
  );
}
