import { useEffect, useState } from 'react';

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

// TODO: saving looks fine in the browser, but:
// - the result of a save is applied in more than one commit;
// - "Saved N items" does not always match what was sent;
// - edits made while the request is in flight are reported as saved.
// Think about what `items` means after `await`, and which values here are really state.
export function useChecklist(): Checklist {
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  function addItem(text = ''): void {
    setItems([...items, { id: Date.now(), text, done: false }]);
    setDirty(true);
  }

  function updateText(id: number, text: string): void {
    setItems(items.map((item) => (item.id === id ? { ...item, text } : item)));
    setDirty(true);
  }

  function toggle(id: number): void {
    setItems(items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
    setDirty(true);
  }

  function clearDone(): void {
    setItems(items.filter((item) => !item.done));
    setDirty(true);
  }

  async function save(): Promise<void> {
    setSaving(true);
    setStatus({ kind: 'saving' });
    try {
      await saveChecklist(items);
      setSaving(false);
      setDirty(false);
    } catch (error) {
      setSaving(false);
      setStatus({ kind: 'error', reason: error instanceof Error ? error.message : String(error) });
    }
  }

  // Show how many items are saved once the request is done.
  useEffect(() => {
    if (!saving && status.kind === 'saving') {
      setStatus({ kind: 'saved', count: items.length });
    }
  }, [saving, status, items]);

  return { items, status, dirty, addItem, updateText, toggle, clearDone, save };
}
