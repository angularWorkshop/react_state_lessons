import { useState, type FormEvent, type ReactElement } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useChecklist } from '../store/checklist-context';
import { useUiStore } from '../store/ui-store';

export function ChecklistRow({ id }: { id: number }): ReactElement | null {
  const item = useChecklist((state) => state.items.find((candidate) => candidate.id === id));
  const toggle = useChecklist((state) => state.toggle);
  const remove = useChecklist((state) => state.remove);

  if (!item) return null;
  return (
    <li className="row">
      <label>
        <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} />
        {item.title}
      </label>
      <button type="button" onClick={() => remove(item.id)}>
        Remove {item.title}
      </button>
    </li>
  );
}

export function Checklist({ title }: { title: string }): ReactElement {
  const [draft, setDraft] = useState('');
  const ids = useChecklist(useShallow((state) => state.items.map((item) => item.id)));
  const done = useChecklist((state) => state.items.filter((item) => item.done).length);
  const add = useChecklist((state) => state.add);
  const clearDone = useChecklist((state) => state.clearDone);
  const compact = useUiStore((state) => state.compact);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    add(draft);
    setDraft('');
  }

  return (
    <section aria-label={title} style={{ padding: compact ? 4 : 16 }}>
      <h2>{title}</h2>
      <p className="muted">
        {done} of {ids.length} done
      </p>
      <ul>
        {ids.map((id) => (
          <ChecklistRow key={id} id={id} />
        ))}
      </ul>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label={`New item in ${title}`} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add to {title}</button>
        <button type="button" onClick={clearDone} disabled={done === 0}>
          Clear done in {title}
        </button>
      </form>
    </section>
  );
}
