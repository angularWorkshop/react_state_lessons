import { createContext, useContext, useMemo, useState, type ReactElement, type ReactNode } from 'react';

import { filterMembers, MEMBERS, type Member } from '../data/members';

export interface SearchValue {
  query: string;
  setQuery: (query: string) => void;
  results: Member[];
}

const SearchContext = createContext<SearchValue | null>(null);

// The provider owns the query. Its children come from the parent as ready elements,
// so a keystroke re-renders only the components that read this context.
export function SearchProvider({ children }: { children: ReactNode }): ReactElement {
  const [query, setQuery] = useState('');
  const results = useMemo(() => filterMembers(MEMBERS, query), [query]);
  const value = useMemo(() => ({ query, setQuery, results }), [query, results]);

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch(): SearchValue {
  const value = useContext(SearchContext);
  if (value === null) {
    throw new Error('useSearch must be used inside <SearchProvider>');
  }
  return value;
}
