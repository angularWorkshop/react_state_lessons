import { useState, type FormEvent, type ReactElement } from 'react';

import { useGetTaskQuery, useUpdateTaskMutation } from '../services/tasks-api';

// TODO: after the task is deleted the panel keeps showing it, and the rename form
// loses the draft when the server rejects it. See "Правила поведения" in the theory.

export function TaskDetails({ id }: { id: number }): ReactElement {
  const { data: task, error } = useGetTaskQuery(id);
  const [updateTask] = useUpdateTaskMutation();
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await updateTask({ id, title: draft });
    setDraft('');
  }

  if (!task) {
    return <article aria-label={`Task ${id}`}>{error ? 'Task not found' : 'Loading task…'}</article>;
  }

  return (
    <article aria-label={`Task ${id}`}>
      <h2>{task.title}</h2>
      <p>{task.done ? 'done' : 'open'}</p>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label={`Title of task ${id}`} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit" aria-label={`Save task ${id}`}>
          Save
        </button>
      </form>
    </article>
  );
}
