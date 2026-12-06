import type { Issue, IssuePriority } from '../api/issues';

/** What the edit form holds while the user types. Drafts in the UI store have the same shape. */
export interface IssueFormValues {
  title: string;
  priority: IssuePriority;
  assignee: string;
}

export const PRIORITIES: readonly IssuePriority[] = ['low', 'medium', 'high'];

export function toFormValues(issue: Issue): IssueFormValues {
  return { title: issue.title, priority: issue.priority, assignee: issue.assignee ?? '' };
}

export function sameFormValues(a: IssueFormValues, b: IssueFormValues): boolean {
  return a.title === b.title && a.priority === b.priority && a.assignee === b.assignee;
}
