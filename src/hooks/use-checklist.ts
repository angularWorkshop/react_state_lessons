import { useRef, useState } from 'react';

import { INITIAL_ITEMS, saveChecklist, type Item } from '../api';

export type SaveStatus =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'saved'; count: number }
  | { kind: 'error'; reason: string };

export interface Checklist {
  items: Item[];
  status: SaveStatus;
  dirty: boolean;
  addItem: (text?: string) => void;
  updateText: (id: number, text: string) => void;
  toggle: (id: number) => void;
  clearDone: () => void;
  save: () => Promise<void>;
}

export function useChecklist(): Checklist {
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  // The exact array that was last saved. "Dirty" is derived from it, not stored.
  const [savedItems, setSavedItems] = useState<Item[]>(INITIAL_ITEMS);
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  const nextId = useRef(Math.max(...INITIAL_ITEMS.map((item) => item.id)) + 1);

  // Safe to call several times in one handler: every call queues its own updater.
  function addItem(text = ''): void {
    const id = nextId.current;
    nextId.current += 1;
    setItems((current) => [...current, { id, text, done: false }]);
  }

  function updateText(id: number, text: string): void {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, text } : item)));
  }

  function toggle(id: number): void {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }

  function clearDone(): void {
    setItems((current) => current.filter((item) => !item.done));
  }

  async function save(): Promise<void> {
    // `items` is the snapshot of this render: exactly what we send.
    const sent = items;
    setStatus({ kind: 'saving' });
    try {
      const count = await saveChecklist(sent);
      // Both updates after await are batched into one commit.
      setSavedItems(sent);
      setStatus({ kind: 'saved', count });
    } catch (error) {
      setStatus({ kind: 'error', reason: error instanceof Error ? error.message : String(error) });
    }
  }

  return {
    items,
    status,
    dirty: items !== savedItems,
    addItem,
    updateText,
    toggle,
    clearDone,
    save,
  };
}
