// TODO: the field belongs to the component, the URL gets the query after a pause.
// - write `q` with replaceState once the user stops typing for `delay` ms (trimmed, empty = no param);
// - Back / Forward must overwrite the field, but the hook's own writes must never come back into it;
// - commit() writes right away, clear() empties both right away.
import { useState } from 'react';

import { useSearchParam } from '../url/location-store';

export const SEARCH_DELAY = 300;

export interface UrlSearch {
  /** What is in the input right now. Owned by the component, not by the URL. */
  input: string;
  setInput: (value: string) => void;
  /** Writes the input to the URL immediately (Enter). */
  commit: () => void;
  /** Empties the input and the URL param immediately (Escape, Clear). */
  clear: () => void;
}

export function useUrlSearch(param = 'q', delay = SEARCH_DELAY): UrlSearch {
  const urlValue = useSearchParam(param);
  const [input, setInput] = useState(urlValue);
  void delay;

  // TODO
  const commit = () => {};
  const clear = () => setInput('');

  return { input, setInput, commit, clear };
}
