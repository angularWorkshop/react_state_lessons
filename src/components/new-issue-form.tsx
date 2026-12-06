import { useState, type FormEvent, type ReactElement } from 'react';

import { useCreateIssue } from '../hooks/use-issue-mutations';

export function NewIssueForm(): ReactElement {
  const [title, setTitle] = useState('');
  const createIssue = useCreateIssue();
  const trimmed = title.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!trimmed || createIssue.isPending) return;
    createIssue.mutate(trimmed, { onSuccess: () => setTitle('') });
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <label>
        New issue <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="submit" disabled={!trimmed || createIssue.isPending}>
        {createIssue.isPending ? 'Adding…' : 'Add issue'}
      </button>
      {createIssue.isError ? (
        <p role="alert" className="error">
          Could not create issue
        </p>
      ) : null}
    </form>
  );
}
