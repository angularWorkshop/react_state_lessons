import { atom } from 'jotai';

// One note. Every NoteEditor gets its own value of this atom from its own store.
export const noteTextAtom = atom('');
