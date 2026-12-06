import type { ReactElement } from 'react';

import { useGetMembersQuery, type ApiError } from '../services/team-api';

// transformErrorResponse changes the value, not the declared type: the hook still types
// `error` as FetchBaseQueryError | SerializedError. Narrow it once, here.
function errorMessage(error: unknown): string {
  const message = (error as Partial<ApiError> | undefined)?.message;
  return typeof message === 'string' ? message : 'Unknown error';
}

export function TeamTable(): ReactElement {
  const { data: members, isLoading, isFetching, error, refetch } = useGetMembersQuery();

  return (
    <section>
      <div className="row">
        <button type="button" onClick={() => void refetch()} disabled={isFetching}>
          Refresh
        </button>
      </div>
      {error ? (
        <p role="alert" className="error">
          {errorMessage(error)}
        </p>
      ) : null}
      {isLoading ? <p>Loading team…</p> : null}
      {members && members.length === 0 ? <p>No members</p> : null}
      {members && members.length > 0 ? (
        <table aria-label="Team">
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.role}</td>
                <td>{member.active ? 'active' : 'inactive'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  );
}
