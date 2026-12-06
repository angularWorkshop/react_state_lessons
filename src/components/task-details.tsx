import { useState, type FormEvent, type ReactElement } from 'react';

import { useGetTaskQuery, useUpdateTaskMutation } from '../services/tasks-api';

export function TaskDetails({ id }: { id: number }): ReactElement {
  const { data: task, error } = useGetTaskQuery(id);
  const [updateTask, { isLoading: isSaving }] = useUpdateTaskMutation();
  const [draft, setDraft] = useState('');
  const [saveError, setSaveError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setSaveError(false);
    try {
      await updateTask({ id, title }).unwrap();
      setDraft('');
    } catch {
      setSaveError(true);
    }
  }

  // After a delete the detail entry is refetched and the server answers 404:
  // the error is newer than the data we still hold, so it wins.
  if (error && 'status' in error && error.status === 404) {
    return (
      <article aria-label={`Task ${id}`}>
        <p>Task not found</p>
      </article>
    );
  }
  if (!task) return <article aria-label={`Task ${id}`}>Loading task…</article>;

  return (
    <article aria-label={`Task ${id}`}>
      <h2>{task.title}</h2>
      <p>{task.done ? 'done' : 'open'}</p>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label={`Title of task ${id}`} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit" aria-label={`Save task ${id}`} disabled={isSaving}>
          Save
        </button>
      </form>
      {saveError ? (
        <p role="alert" className="error">
          Could not save
        </p>
      ) : null}
    </article>
  );
}
