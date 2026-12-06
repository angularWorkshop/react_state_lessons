import { useSyncExternalStore } from 'react';

type Listener = () => void;

// pushState and replaceState do not fire any event, so navigate() wakes subscribers itself.
const listeners = new Set<Listener>();

export function subscribeToLocation(listener: Listener): () => void {
  listeners.add(listener);
  // popstate covers Back / Forward and history.go().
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
