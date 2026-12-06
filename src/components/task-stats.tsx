import type { ReactElement } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useTaskStore } from '../store/task-store';

export function TaskStats(): ReactElement {
  // The selector builds a new object every time; useShallow compares it field by field.
  const { total, done } = useTaskStore(
    useShallow((state) => ({
      total: state.tasks.length,
      done: state.tasks.filter((task) => task.done).length,
    })),
  );
  const clearDone = useTaskStore((state) => state.clearDone);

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
