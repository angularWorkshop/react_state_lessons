import { useState, type FormEvent, type ReactElement } from 'react';

import { selectVisibleTasks, useTaskStore } from '../store/task-store';

export function TaskList(): ReactElement {
  const [draft, setDraft] = useState('');
  // TODO: once selectVisibleTasks filters for real, it returns a new array on every call
  // and this line breaks the component. Fix the subscription.
  const visible = useTaskStore(selectVisibleTasks);
  const addTask = useTaskStore((state) => state.addTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const removeTask = useTaskStore((state) => state.removeTask);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    addTask(draft);
    setDraft('');
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Task title" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add task</button>
      </form>
      {visible.length === 0 ? (
        <p className="muted">No tasks</p>
      ) : (
        <ul aria-label="Tasks">
          {visible.map((task) => (
            <li key={task.id} className="row">
              <label>
                <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                {task.title}
              </label>
              <button type="button" onClick={() => removeTask(task.id)}>
                Delete {task.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
