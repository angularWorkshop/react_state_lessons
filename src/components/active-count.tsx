import type { ReactElement } from 'react';

import { useTeamMembers } from '../queries/team-queries';

interface ActiveCountProps {
  teamId: number;
}

// TODO: this component subscribes to the whole list, so it re-renders on every change of any
// member. Subscribe to the number only (select), so it re-renders only when the number changes.
export function ActiveCount({ teamId }: ActiveCountProps): ReactElement | null {
  const { data: members } = useTeamMembers(teamId);

  if (members === undefined) return null;
  return <p>Active: {members.filter((member) => member.active).length}</p>;
}
