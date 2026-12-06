import { useDeferredValue, type ReactElement } from 'react';

import { useUrlSearch } from '../search/use-url-search';
import { ResultsList } from './results-list';

export function SearchPage(): ReactElement {
  const { input, setInput, commit, clear } = useUrlSearch();
  const deferredInput = useDeferredValue(input);
  const isStale = input !== deferredInput;

  return (
    <section>
      <div className="row">
        <input
          aria-label="Search cities"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
            if (event.key === 'Escape') clear();
          }}
        />
        <button onClick={clear} disabled={input === ''}>
          Clear
        </button>
      </div>
      <div data-testid="results" aria-busy={isStale} style={{ opacity: isStale ? 0.6 : 1 }}>
        <ResultsList query={deferredInput} />
      </div>
    </section>
  );
}
