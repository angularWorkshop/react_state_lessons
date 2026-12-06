export type IssueStatus = 'open' | 'closed';

export interface Issue {
  id: number;
  title: string;
  status: IssueStatus;
}

export type IssuePatch = Partial<Pick<Issue, 'title' | 'status'>>;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

export const issuesApi = {
  list: (status: IssueStatus) => request<Issue[]>(`/api/issues?status=${status}`),
  detail: (id: number) => request<Issue>(`/api/issues/${id}`),
  create: (title: string) => request<Issue>('/api/issues', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id: number, patch: IssuePatch) =>
    request<Issue>(`/api/issues/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
};
