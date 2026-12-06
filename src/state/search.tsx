// TODO: part of the re-render storm starts here. See the note in src/state/app-state.tsx.
import { createContext, useContext, type ReactElement, type ReactNode } from 'react';

import { filterMembers, MEMBERS, type Member } from '../data/members';

export interface SearchValue {
  query: string;
  setQuery: (query: string) => void;
  results: Member[];
}

const SearchContext = createContext<SearchValue>({ query: '', setQuery: () => {}, results: MEMBERS });

interface SearchProviderProps {
  query: string;
  onQueryChange: (query: string) => void;
  children: ReactNode;
}

export function SearchProvider({ query, onQueryChange, children }: SearchProviderProps): ReactElement {
  return (
    <SearchContext.Provider value={{ query, setQuery: onQueryChange, results: filterMembers(MEMBERS, query) }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch(): SearchValue {
  return useContext(SearchContext);
}
