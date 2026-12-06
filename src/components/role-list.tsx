import { createSelector, lruMemoize } from '@reduxjs/toolkit';
import { useMemo, type ReactElement } from 'react';
import { shallowEqual } from 'react-redux';

import { useGetMembersQuery, type Member } from '../services/team-api';

// A factory: every RoleList gets its own selector, so two lists do not evict each other's result.
function makeSelectByRole(role: Member['role']) {
  return createSelector(
    [(result: { data?: Member[] }) => result.data],
    (data) => (data ?? []).filter((member) => member.role === role),
    // A refetch where only other roles changed still returns the previous array.
    { memoize: lruMemoize, memoizeOptions: { resultEqualityCheck: shallowEqual } },
  );
}

export function RoleList({ role }: { role: Member['role'] }): ReactElement {
  const selectByRole = useMemo(() => makeSelectByRole(role), [role]);
  const { members } = useGetMembersQuery(undefined, {
    selectFromResult: (result) => ({ members: selectByRole(result) }),
  });

  return (
    <section aria-label={`${role}s`}>
      <h2>{role}s</h2>
      {members.length === 0 ? (
        <p className="muted">No {role}s</p>
      ) : (
        <ul>
          {members.map((member) => (
            <li key={member.id}>{member.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
