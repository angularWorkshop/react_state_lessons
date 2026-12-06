import type { ReactElement } from 'react';

import { useGetMembersQuery, type Member } from '../services/team-api';

// TODO: every list re-renders whenever anything in the query result changes.
// Select the members of one role so that refetches and edits of other roles do not reach the list.

export function RoleList({ role }: { role: Member['role'] }): ReactElement {
  const { data } = useGetMembersQuery();
  const members = (data ?? []).filter((member) => member.role === role);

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
