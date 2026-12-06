import { skipToken, useQuery } from '@tanstack/react-query';

import { teamApi, teamKeys, type Member } from '../api/team';

// Selectors live outside components: stable functions, easy to test without React.
export const selectSortedNames = (members: Member[]): string[] =>
  members.map((member) => member.name).sort((a, b) => a.localeCompare(b));

export const selectActiveCount = (members: Member[]): number => members.filter((member) => member.active).length;

// Step 1: the user. Without a user there is nothing to request: skipToken disables the query
// and keeps the types honest (no `userId!`).
export function useUserTeamId(userId: number | null) {
  return useQuery({
    queryKey: teamKeys.user(userId),
    queryFn: userId === null ? skipToken : () => teamApi.fetchUser(userId),
    staleTime: 60_000,
    // The panel only needs the team id; it re-renders only when the id changes.
    select: (user) => user.teamId,
  });
}

// Step 2: the members of the user's team. The key depends on the team, not on the user:
// two users of one team share one cache entry.
export function useTeamMembers<TData = Member[]>(
  teamId: number | null | undefined,
  select?: (members: Member[]) => TData,
) {
  return useQuery({
    queryKey: teamKeys.members(teamId ?? null),
    queryFn: teamId == null ? skipToken : () => teamApi.fetchMembers(teamId),
    staleTime: 60_000,
    select,
  });
}
