// TODO: connect the form to the draft store.
// - Start from the stored draft if there is one, and write every change back to the store
//   (values equal to the server's are not a draft).
// - "Close" keeps the draft, "Discard changes" drops it.
// - Show "Could not save changes" when the save fails; the button says "Saving…" while it runs.
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import type { Issue } from '../api/issues';
import { PRIORITIES, toFormValues, type IssueFormValues } from '../forms/form-values';
import { issueSchema, type IssueFormOutput } from '../forms/issue-schema';
import { useUpdateIssue } from '../queries/issue-mutations';
import { useUiStore } from '../state/ui-store';

export function IssueEditor({ issue }: { issue: Issue }): ReactElement {
  const stopEditing = useUiStore((state) => state.stopEditing);
  const update = useUpdateIssue();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IssueFormValues, unknown, IssueFormOutput>({
    resolver: zodResolver(issueSchema),
    defaultValues: toFormValues(issue),
  });

  const onSubmit = (changes: IssueFormOutput) => update.mutate({ id: issue.id, changes });

  return (
    <form aria-label={`Edit issue ${issue.id}`} onSubmit={handleSubmit(onSubmit)} noValidate>
      <p>
        <label>
          Title <input {...register('title')} />
        </label>
        {errors.title ? <span className="error"> {errors.title.message}</span> : null}
      </p>
      <p>
        <label>
          Priority{' '}
          <select {...register('priority')}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          Assignee <input {...register('assignee')} />
        </label>
        {errors.assignee ? <span className="error"> {errors.assignee.message}</span> : null}
      </p>
      <div className="row">
        <button type="submit">Save</button>
        <button type="button" onClick={stopEditing}>
          Close
        </button>
        <button type="button" onClick={stopEditing}>
          Discard changes
        </button>
      </div>
    </form>
  );
}
