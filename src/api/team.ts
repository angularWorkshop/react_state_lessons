// The app talks to the backend only through `teamApi`. The preview uses the fake below;
// tests replace it with a backend that answers only when the test says so.

export interface User {
  id: number;
  name: string;
  teamId: number | null;
}

export interface Member {
  id: number;
  name: string;
  active: boolean;
}

// The picker does not need a request: it is a static directory.
export const DIRECTORY: Array<Pick<User, 'id' | 'name'>> = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Boris' },
  { id: 3, name: 'Gleb' },
  { id: 4, name: 'Vera' },
];

export const teamKeys = {
  user: (userId: number | null) => ['users', userId] as const,
  members: (teamId: number | null) => ['teams', teamId, 'members'] as const,
};

const USERS: User[] = [
  { id: 1, name: 'Anna', teamId: 10 },
  { id: 2, name: 'Boris', teamId: 20 },
  { id: 3, name: 'Gleb', teamId: 10 },
  { id: 4, name: 'Vera', teamId: null },
];

const MEMBERS: Record<number, Member[]> = {
  10: [
    { id: 11, name: 'Zoya', active: true },
    { id: 12, name: 'Anna', active: true },
    { id: 13, name: 'Gleb', active: false },
  ],
  20: [
    { id: 21, name: 'Boris', active: true },
    { id: 22, name: 'Mark', active: false },
  ],
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const teamApi = {
  async fetchUser(id: number): Promise<User> {
    await delay(400);
    const user = USERS.find((item) => item.id === id);
    if (!user) throw new Error('User not found');
    return { ...user };
  },

  async fetchMembers(teamId: number): Promise<Member[]> {
    await delay(400);
    return (MEMBERS[teamId] ?? []).map((member) => ({ ...member }));
  },
};
