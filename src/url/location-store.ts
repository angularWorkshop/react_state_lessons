import { useSyncExternalStore } from 'react';

// The location store from the previous lesson, plus helpers for a single search param.

type Listener = () => void;

const listeners = new Set<Listener>();

export function subscribeToLocation(listener: Listener): () => void {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

export function getSearchSnapshot(): string {
  return window.location.search;
}

export function getServerSearchSnapshot(): string {
  return '';
}

export function useLocationSearch(): string {
  return useSyncExternalStore(subscribeToLocation, getSearchSnapshot, getServerSearchSnapshot);
}

export interface NavigateOptions {
  replace?: boolean;
}

/** Writes a new query string. Returns false when the URL would not change. */
export function navigate(search: string, { replace = false }: NavigateOptions = {}): boolean {
  const query = search.replace(/^\?/, '');
  const nextSearch = query ? `?${query}` : '';
  if (nextSearch === window.location.search) {
    return false;
  }

  const url = `${window.location.pathname}${nextSearch}${window.location.hash}`;
  if (replace) {
    window.history.replaceState(window.history.state, '', url);
  } else {
    window.history.pushState(null, '', url);
  }

  for (const listener of [...listeners]) {
    listener();
  }
  return true;
}

/** Value of one search param, '' when it is missing. Re-renders only when that value changes. */
export function useSearchParam(name: string): string {
  const search = useLocationSearch();
  return new URLSearchParams(search).get(name) ?? '';
}

/** Sets one param (an empty value removes it) and keeps every other param as it is. */
export function writeSearchParam(name: string, value: string, options?: NavigateOptions): boolean {
  const query = new URLSearchParams(window.location.search);
  if (value) {
    query.set(name, value);
  } else {
    query.delete(name);
  }
  const next = query.toString();
  return navigate(next ? `?${next}` : '', options);
}
