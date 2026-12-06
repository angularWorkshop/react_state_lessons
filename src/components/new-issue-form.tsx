import { useState, type FormEvent, type ReactElement } from 'react';

import { useCreateIssue } from '../hooks/use-issue-mutations';

export function NewIssueForm(): ReactElement {
  const [title, setTitle] = useState('');
  const createIssue = useCreateIssue();

  // TODO:
  //   - send the trimmed title; never send an empty one ("Add issue" is disabled then);
  //   - while the request is pending the button says "Adding…", is disabled,
  //     and a second submit (Enter in the field) does nothing;
  //   - clear the input only after success; on error show role="alert" "Could not create issue".
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    createIssue.mutate(title);
    setTitle('');
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <label>
        New issue <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="submit">Add issue</button>
    </form>
  );
}
