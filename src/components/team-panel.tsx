import type { ReactElement } from 'react';

import { selectSortedNames, useTeamMembers, useUserTeamId } from '../queries/team-queries';
import { ActiveCount } from './active-count';

interface MemberListProps {
  teamId: number;
}

export function MemberList({ teamId }: MemberListProps): ReactElement {
  const { data: names, isLoading, isError } = useTeamMembers(teamId, selectSortedNames);

  if (isLoading) return <p>Loading members…</p>;
  if (isError) return <p className="error">Could not load members</p>;

  return (
    <ul aria-label="Members">
      {names?.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}

interface TeamPanelProps {
  userId: number | null;
}

export function TeamPanel({ userId }: TeamPanelProps): ReactElement {
  // isLoading, not isPending: a disabled query is pending forever, but it is not loading.
  const { data: teamId, isLoading, isError } = useUserTeamId(userId);

  if (userId === null) return <p className="muted">Pick a user</p>;
  if (isLoading) return <p>Loading user…</p>;
  if (isError) return <p className="error">Could not load user</p>;
  if (teamId === null || teamId === undefined) return <p>No team</p>;

  return (
    <section aria-label="Team">
      <h2>Team {teamId}</h2>
      <ActiveCount teamId={teamId} />
      <MemberList teamId={teamId} />
    </section>
  );
}
