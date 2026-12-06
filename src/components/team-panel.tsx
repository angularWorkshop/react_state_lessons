import type { ReactElement } from 'react';

import { useTeamMembers, useUserTeamId } from '../queries/team-queries';
import { ActiveCount } from './active-count';

interface MemberListProps {
  teamId: number;
}

// TODO: derive the sorted names with select (selectSortedNames) instead of sorting here.
export function MemberList({ teamId }: MemberListProps): ReactElement {
  const { data: members, isPending, isError } = useTeamMembers(teamId);

  if (isPending) return <p>Loading members…</p>;
  if (isError) return <p className="error">Could not load members</p>;

  const names = members.map((member) => member.name).sort();

  return (
    <ul aria-label="Members">
      {names.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}

interface TeamPanelProps {
  userId: number | null;
}

// TODO: states of the chain:
//   - no user picked: "Pick a user" and no spinner;
//   - the user is loading: "Loading user…"; the user failed: "Could not load user";
//   - the user has no team: "No team";
//   - otherwise: heading "Team <id>", ActiveCount and MemberList.
// Careful: a query that is switched off is "pending" forever, but it is not loading.
export function TeamPanel({ userId }: TeamPanelProps): ReactElement {
  const { data: teamId, isPending, isError } = useUserTeamId(userId);

  if (isPending) return <p>Loading user…</p>;
  if (isError) return <p className="error">Could not load user</p>;

  return (
    <section aria-label="Team">
      <h2>Team {teamId}</h2>
      <ActiveCount teamId={teamId ?? 0} />
      <MemberList teamId={teamId ?? 0} />
    </section>
  );
}
