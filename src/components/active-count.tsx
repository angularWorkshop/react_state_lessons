import type { ReactElement } from 'react';

import { selectActiveCount, useTeamMembers } from '../queries/team-queries';

interface ActiveCountProps {
  teamId: number;
}

// Subscribes to a number, not to the list: a refetch that changes names
// but not the number of active members does not re-render this component.
export function ActiveCount({ teamId }: ActiveCountProps): ReactElement | null {
  const { data: active } = useTeamMembers(teamId, selectActiveCount);

  if (active === undefined) return null;
  return <p>Active: {active}</p>;
}
