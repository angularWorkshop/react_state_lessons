import { atom } from 'jotai';
import { atomWithRefresh, unwrap } from 'jotai/utils';

import { api, type User } from './api';
import { loadable } from './loadable';

export const userIdAtom = atom(1);

// An async derived atom. When userIdAtom changes, Jotai calls read again and aborts
// the signal of the previous call. The old promise can still resolve, but nobody reads it.
// atomWithRefresh: `set(userAtom)` without arguments runs read again (used by Retry).
export const userAtom = atomWithRefresh(async (get, { signal }) => api.getUser(get(userIdAtom), signal));

// For the status line: never suspends, never throws.
export const userLoadableAtom = loadable(userAtom);

// For the badge: never suspends; while the next user loads, keep showing the previous one.
// unwrap rethrows errors, so the error is turned into null first.
const userOrNullAtom = atom(async (get): Promise<User | null> => {
  try {
    return await get(userAtom);
  } catch {
    return null;
  }
});
const keepPrevious = (prev?: User | null) => prev ?? null;
export const userBadgeAtom = unwrap(userOrNullAtom, keepPrevious);
