// The app talks to the backend only through `issuesApi`. The preview uses the in-memory server below;
// tests replace its methods with a backend that answers only when the test says so.

export type IssuePriority = 'low' | 'medium' | 'high';

export interface Issue {
  id: number;
  title: string;
  priority: IssuePriority;
  assignee: string | null;
}

/** What the edit form sends: every editable field, already validated and normalized. */
export interface IssueChanges {
  title: string;
  priority: IssuePriority;
  assignee: string | null;
}

let server: Issue[] = [
  { id: 1, title: 'Login button does nothing', priority: 'high', assignee: 'ann@example.com' },
  { id: 2, title: 'Export drops the last row', priority: 'medium', assignee: null },
  { id: 3, title: 'Tooltips unreadable in dark theme', priority: 'low', assignee: 'bob@example.com' },
  { id: 4, title: 'Password reset sent twice', priority: 'high', assignee: null },
  { id: 5, title: 'Search ignores accents', priority: 'medium', assignee: null },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
// Every third write fails, so the rollback is visible in the preview.
let writes = 0;
const maybeFail = () => {
  writes += 1;
  if (writes % 3 === 0) throw new Error('Server error');
};

export const issuesApi = {
  async list(): Promise<Issue[]> {
    await delay(300);
    return server.map((issue) => ({ ...issue }));
  },

  /** Returns the saved issue as the server stores it. */
  async update(id: number, changes: IssueChanges): Promise<Issue> {
    await delay(800);
    maybeFail();
    const issue = server.find((item) => item.id === id);
    if (!issue) throw new Error('Not found');
    Object.assign(issue, changes);
    return { ...issue };
  },

  async remove(ids: number[]): Promise<void> {
    await delay(800);
    maybeFail();
    server = server.filter((issue) => !ids.includes(issue.id));
  },
};
