import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import type { Issue } from '../api/issues';
import { PRIORITIES, sameFormValues, toFormValues, type IssueFormValues } from '../forms/form-values';
import { issueSchema, type IssueFormOutput } from '../forms/issue-schema';
import { useUpdateIssue } from '../queries/issue-mutations';
import { useUiStore } from '../state/ui-store';

export function IssueEditor({ issue }: { issue: Issue }): ReactElement {
  const saveDraft = useUiStore((state) => state.saveDraft);
  const discardDraft = useUiStore((state) => state.discardDraft);
  const stopEditing = useUiStore((state) => state.stopEditing);
  const update = useUpdateIssue();

  // Read once, on mount: what the server has, and what the user left unsaved last time.
  const [original] = useState(() => toFormValues(issue));
  const [initialValues] = useState(() => useUiStore.getState().drafts[issue.id] ?? original);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<IssueFormValues, unknown, IssueFormOutput>({
    resolver: zodResolver(issueSchema),
    defaultValues: initialValues,
  });

  // Every change goes to the store, so closing the editor or switching issues does not lose it.
  // Values equal to the server's are not a draft.
  useEffect(() => {
    const subscription = watch(() => {
      const values = getValues();
      if (sameFormValues(values, original)) discardDraft(issue.id);
      else saveDraft(issue.id, values);
    });
    return () => subscription.unsubscribe();
  }, [watch, getValues, original, issue.id, saveDraft, discardDraft]);

  const onSubmit = (changes: IssueFormOutput) => update.mutate({ id: issue.id, changes });

  const invalid = (field: keyof IssueFormValues) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {};

  const message = (field: keyof IssueFormValues) =>
    errors[field]?.message ? (
      <span id={`${field}-error`} className="error">
        {' '}
        {errors[field].message}
      </span>
    ) : null;

  return (
    <form aria-label={`Edit issue ${issue.id}`} onSubmit={handleSubmit(onSubmit)} noValidate>
      <p>
        <label>
          Title <input {...register('title')} {...invalid('title')} />
        </label>
        {message('title')}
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
          Assignee <input {...register('assignee')} {...invalid('assignee')} />
        </label>
        {message('assignee')}
      </p>
      {update.isError ? (
        <p role="alert" className="error">
          Could not save changes
        </p>
      ) : null}
      <div className="row">
        <button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={stopEditing}>
          Close
        </button>
        <button
          type="button"
          onClick={() => {
            discardDraft(issue.id);
            stopEditing();
          }}
        >
          Discard changes
        </button>
      </div>
    </form>
  );
}
