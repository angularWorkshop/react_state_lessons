import { useQuery } from '@tanstack/react-query';

import { teamApi, teamKeys, type Member } from '../api/team';

// TODO: pure selectors — names sorted alphabetically, the number of active members.
export const selectSortedNames = (members: Member[]): string[] => members.map((member) => member.name);

export const selectActiveCount = (members: Member[]): number => members.length;

// TODO: step 1 of the chain. Nothing must be requested while no user is picked
// (skipToken or enabled), and without `userId as number` lies.
export function useUserTeamId(userId: number | null) {
  return useQuery({
    queryKey: teamKeys.user(userId),
    queryFn: () => teamApi.fetchUser(userId as number),
    select: (user) => user.teamId,
  });
}

// TODO: step 2. The members of a team can be requested only when the team is known
// and is not null. Users of one team must share one cache entry.
// Both queries keep data fresh for a minute.
export function useTeamMembers<TData = Member[]>(
  teamId: number | null | undefined,
  select?: (members: Member[]) => TData,
) {
  return useQuery({
    queryKey: teamKeys.members(teamId ?? null),
    queryFn: () => teamApi.fetchMembers(teamId as number),
    select,
  });
}
