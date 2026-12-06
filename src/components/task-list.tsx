import { useState, type FormEvent, type ReactElement } from 'react';

import { useAddTaskMutation, useDeleteTaskMutation, useGetTasksQuery, useUpdateTaskMutation } from '../services/tasks-api';

export function TaskList(): ReactElement {
  const { data: tasks, isLoading, isError } = useGetTasksQuery();
  const [addTask] = useAddTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    await addTask(title);
    setDraft('');
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="New task" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add task</button>
      </form>
      {isLoading ? <p>Loading tasks…</p> : null}
      {isError ? (
        <p role="alert" className="error">
          Could not load tasks
        </p>
      ) : null}
      <ul aria-label="Tasks">
        {tasks?.map((task) => (
          <li key={task.id}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => void updateTask({ id: task.id, done: !task.done })}
              />
              {task.title}
            </label>{' '}
            <button type="button" aria-label={`Delete ${task.title}`} onClick={() => void deleteTask(task.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
