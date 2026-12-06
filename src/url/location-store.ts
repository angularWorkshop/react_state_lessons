// TODO: turn the URL into an external store.
// - useLocationSearch() must re-render after navigate() and on popstate (Back / Forward);
// - navigate() must support { replace: true }, keep pathname and hash, and skip writes that change nothing.
// pushState and replaceState fire no events, so subscribers have to be woken up by hand.
import { useState } from 'react';

type Listener = () => void;

export function subscribeToLocation(listener: Listener): () => void {
  // TODO
  void listener;
  return () => {};
}

export function getSearchSnapshot(): string {
  return window.location.search;
}

export function getServerSearchSnapshot(): string {
  return '';
}

export function useLocationSearch(): string {
  // TODO: this copy is read once and never updates
  const [search] = useState(() => window.location.search);
  return search;
}

export interface NavigateOptions {
  replace?: boolean;
}

/** Writes a new query string. Returns false when the URL would not change. */
export function navigate(search: string, { replace = false }: NavigateOptions = {}): boolean {
  // TODO
  void replace;
  window.history.pushState(null, '', search);
  return true;
}
