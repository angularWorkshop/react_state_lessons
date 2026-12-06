import { useRef, type ReactElement } from 'react';
import { flushSync } from 'react-dom';

import { RELEASE_STEPS } from '../api';
import { useChecklist, type SaveStatus } from '../hooks/use-checklist';

function statusText(status: SaveStatus): string {
  switch (status.kind) {
    case 'idle':
      return '';
    case 'saving':
      return 'Saving…';
    case 'saved':
      return `Saved ${status.count} items`;
    case 'error':
      return `Save failed: ${status.reason}`;
  }
}

export function Checklist(): ReactElement {
  const { items, status, dirty, addItem, updateText, toggle, clearDone, save } = useChecklist();
  const listRef = useRef<HTMLUListElement>(null);

  function handleAdd(): void {
    // Without flushSync the new row is not in the DOM yet when we look for it.
    flushSync(() => {
      addItem();
    });
    const inputs = listRef.current?.querySelectorAll<HTMLInputElement>('input[type="text"]');
    inputs?.[inputs.length - 1]?.focus();
  }

  function addReleaseSteps(): void {
    for (const text of RELEASE_STEPS) {
      addItem(text);
    }
  }

  return (
    <section aria-label="Checklist">
      <h1>Release checklist</h1>
      <ul ref={listRef} className="checklist">
        {items.map((item, index) => (
          <li key={item.id}>
            <input
              type="checkbox"
              aria-label={`Done ${index + 1}`}
              checked={item.done}
              onChange={() => toggle(item.id)}
            />
            <input
              type="text"
              aria-label={`Item ${index + 1}`}
              value={item.text}
              onChange={(event) => updateText(item.id, event.target.value)}
            />
          </li>
        ))}
      </ul>
      <div className="row">
        <button type="button" onClick={handleAdd}>
          Add item
        </button>
        <button type="button" onClick={addReleaseSteps}>
          Add release steps
        </button>
        <button type="button" onClick={clearDone}>
          Clear done
        </button>
        <button type="button" onClick={() => void save()} disabled={status.kind === 'saving'}>
          Save
        </button>
      </div>
      <p role="status">{statusText(status)}</p>
      {dirty && <p className="muted">Unsaved changes</p>}
    </section>
  );
}
