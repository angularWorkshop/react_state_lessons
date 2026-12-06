import type { ReactElement } from 'react';

import { useGetMembersQuery } from '../services/team-api';

// TODO: the badge re-renders on every refetch and on every edit of any member.
// Let it receive only its own member.

export function MemberBadge({ id }: { id: number }): ReactElement {
  const { data } = useGetMembersQuery();
  const member = data?.find((item) => item.id === id);

  if (!member) return <span data-testid={`badge-${id}`}>Unknown member</span>;
  return (
    <span data-testid={`badge-${id}`}>
      {member.name} · {member.role}
      {member.active ? '' : ' (inactive)'}
    </span>
  );
}
