import { useCallback, useEffect, useReducer } from 'react';

import {
  type DraftValues,
  EMPTY_DRAFT,
  isEmptyDraft,
  parseDraft,
  sameDraft,
  serializeDraft,
  toValues,
} from './draft-schema';

interface DraftState {
  values: DraftValues;
  /** The last values this tab agreed on with localStorage: loaded, saved or taken from another tab. */
  stored: DraftValues;
  /** Another tab changed the draft while this one had unsaved edits. */
  conflict: DraftValues | null;
  restored: boolean;
}

type DraftAction =
  | { type: 'edit'; field: keyof DraftValues; value: string }
  | { type: 'saved'; values: DraftValues }
  | { type: 'remote'; values: DraftValues | null }
  | { type: 'keepMine' }
  | { type: 'takeTheirs' }
  | { type: 'reset' };

function init(key: string): DraftState {
  const draft = parseDraft(window.localStorage.getItem(key));
  const values = toValues(draft);
  return { values, stored: values, conflict: null, restored: draft !== null };
}

function reducer(state: DraftState, action: DraftAction): DraftState {
  switch (action.type) {
    case 'edit':
      return { ...state, values: { ...state.values, [action.field]: action.value } };
    case 'saved':
      return { ...state, stored: action.values };
    case 'remote': {
      const incoming = action.values ?? EMPTY_DRAFT;
      if (sameDraft(incoming, state.values)) {
        return { ...state, stored: incoming, conflict: null };
      }
      const dirty = !sameDraft(state.values, state.stored);
      if (!dirty) {
        const restored = state.restored && action.values !== null;
        return { values: incoming, stored: incoming, conflict: null, restored };
      }
      // Removed elsewhere (sent or discarded): nothing to compare with, our edits become a new draft.
      if (action.values === null) {
        return { ...state, stored: EMPTY_DRAFT, conflict: null };
      }
      return { ...state, conflict: incoming };
    }
    case 'keepMine':
      return { ...state, stored: state.values, conflict: null };
    case 'takeTheirs':
      return state.conflict ? { ...state, values: state.conflict, stored: state.conflict, conflict: null } : state;
    case 'reset':
      return { values: EMPTY_DRAFT, stored: EMPTY_DRAFT, conflict: null, restored: false };
  }
}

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
  const [state, dispatch] = useReducer(reducer, key, init);
  const dirty = !sameDraft(state.values, state.stored);

  const write = useCallback(
    (values: DraftValues) => {
      // An empty form is not a draft: remove the key instead of storing two empty strings.
      if (isEmptyDraft(values)) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, serializeDraft(values, Date.now()));
      }
    },
    [key],
  );

  // Debounced autosave. Paused while a conflict waits for the user: saving now would
  // silently overwrite what the other tab wrote.
  useEffect(() => {
    if (!dirty || state.conflict) return;
    const timer = window.setTimeout(() => {
      write(state.values);
      dispatch({ type: 'saved', values: state.values });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state.values, state.conflict, dirty, delay, write]);

  // The tab is going away (reload, close, mobile background): save now, the timer will not fire.
  useEffect(() => {
    if (!dirty || state.conflict) return;
    const flush = () => {
      write(state.values);
      dispatch({ type: 'saved', values: state.values });
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [state.values, state.conflict, dirty, write]);

  // Other tabs. The storage event never fires in the tab that wrote the value.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return;
      if (event.key !== null && event.key !== key) return;
      // key === null: localStorage.clear() in another tab.
      const draft = event.key === null ? null : parseDraft(event.newValue);
      dispatch({ type: 'remote', values: draft ? toValues(draft) : null });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const keepMine = useCallback(() => {
    write(state.values);
    dispatch({ type: 'keepMine' });
  }, [state.values, write]);

  const takeTheirs = useCallback(() => dispatch({ type: 'takeTheirs' }), []);

  const discard = useCallback(() => {
    window.localStorage.removeItem(key);
    dispatch({ type: 'reset' });
  }, [key]);

  const submit = useCallback(() => {
    const sent = state.values;
    window.localStorage.removeItem(key);
    dispatch({ type: 'reset' });
    return sent;
  }, [key, state.values]);

  const setField = useCallback(
    (field: keyof DraftValues, value: string) => dispatch({ type: 'edit', field, value }),
    [],
  );

  return {
    values: state.values,
    setField,
    status: state.conflict ? 'conflict' : dirty ? 'unsaved' : 'saved',
    restored: state.restored,
    conflict: state.conflict,
    keepMine,
    takeTheirs,
    discard,
    submit,
  };
}
