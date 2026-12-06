import { useCallback, useEffect, useRef, useState } from 'react';

import { useSearchParam, writeSearchParam } from '../url/location-store';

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
  // The last value this hook agreed on with the URL: written by us or taken from it.
  const synced = useRef(urlValue);

  const write = useCallback(
    (value: string) => {
      synced.current = value;
      writeSearchParam(param, value, { replace: true });
    },
    [param],
  );

  // The URL changed and it was not us: Back / Forward or someone else's link.
  // Runs on URL changes only. With `input` in the deps it would also fire on every
  // keystroke and put the old URL value back into the field.
  useEffect(() => {
    if (urlValue !== synced.current) {
      synced.current = urlValue;
      setInput(urlValue);
    }
  }, [urlValue]);

  // Debounced write. A new keystroke, an external change or unmount clears the pending timer.
  useEffect(() => {
    const next = input.trim();
    if (next === synced.current) return;
    const timer = window.setTimeout(() => write(next), delay);
    return () => window.clearTimeout(timer);
  }, [input, delay, write]);

  const commit = useCallback(() => write(input.trim()), [input, write]);

  const clear = useCallback(() => {
    setInput('');
    write('');
  }, [write]);

  return { input, setInput, commit, clear };
}
