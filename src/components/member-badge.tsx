import type { ReactElement } from 'react';

import { useGetMembersQuery } from '../services/team-api';

export function MemberBadge({ id }: { id: number }): ReactElement {
  // Only `member` reaches the component: isFetching flips and other members' edits are ignored.
  // Structural sharing keeps an unchanged member object identical after a refetch.
  const { member } = useGetMembersQuery(undefined, {
    selectFromResult: ({ data }) => ({ member: data?.find((item) => item.id === id) }),
  });

  if (!member) return <span data-testid={`badge-${id}`}>Unknown member</span>;
  return (
    <span data-testid={`badge-${id}`}>
      {member.name} · {member.role}
      {member.active ? '' : ' (inactive)'}
    </span>
  );
}
