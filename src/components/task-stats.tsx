import type { ReactElement } from 'react';

import { useTaskStore } from '../store/task-store';

export function TaskStats(): ReactElement {
  // TODO: this subscribes to the whole store, so stats re-render on filter, search and rename.
  // Select { total, done } with one selector and make it re-render only when the numbers change.
  const { tasks, clearDone } = useTaskStore();
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;

  return (
    <div className="row">
      <p className="muted">
        Done: {done} / {total}
      </p>
      <button type="button" disabled={done === 0} onClick={clearDone}>
        Clear done
      </button>
    </div>
  );
}
