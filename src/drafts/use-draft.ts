// TODO: a draft that survives a reload and knows about other tabs.
// - restore on mount, save once after `delay` ms of quiet, save right away when the page is hidden;
// - submit / discard clear the draft for good;
// - follow the storage event: no local edits -> take the other tab's version,
//   local edits -> a conflict the user resolves; while it is open nothing may be saved.
import { useEffect, useState } from 'react';

import { type DraftValues, EMPTY_DRAFT, parseDraft, serializeDraft, toValues } from './draft-schema';

export type SaveStatus = 'saved' | 'unsaved' | 'conflict';

export interface Draft {
  values: DraftValues;
  setField: (field: keyof DraftValues, value: string) => void;
  status: SaveStatus;
  restored: boolean;
  conflict: DraftValues | null;
  keepMine: () => void;
  takeTheirs: () => void;
  discard: () => void;
  /** Clears the draft everywhere and returns what was sent. */
  submit: () => DraftValues;
}

export function useDraft(key: string, delay: number): Draft {
  void delay;
  const [values, setValues] = useState(() => toValues(parseDraft(window.localStorage.getItem(key))));

  useEffect(() => {
    window.localStorage.setItem(key, serializeDraft(values, Date.now()));
  }, [key, values]);

  return {
    values,
    setField: (field, value) => setValues((current) => ({ ...current, [field]: value })),
    status: 'saved',
    restored: false,
    conflict: null,
    keepMine: () => {},
    takeTheirs: () => {},
    discard: () => setValues(EMPTY_DRAFT),
    submit: () => {
      window.localStorage.removeItem(key);
      setValues(EMPTY_DRAFT);
      return values;
    },
  };
}
