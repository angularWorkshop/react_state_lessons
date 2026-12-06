import { atom } from 'jotai';
import { unwrap } from 'jotai/utils';

import { api } from './api';
import { loadable } from './loadable';

export const userIdAtom = atom(1);

// TODO: this async atom loads the user, but a stale request is never cancelled,
// and there is no way to load the same user again after an error (Retry).
export const userAtom = atom(async (get) => api.getUser(get(userIdAtom), new AbortController().signal));

export const userLoadableAtom = loadable(userAtom);

// TODO: the badge must not suspend, must keep the previous user while the next one loads,
// and must show null (not crash the page) when the request fails.
export const userBadgeAtom = unwrap(userAtom);
