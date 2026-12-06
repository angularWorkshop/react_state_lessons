import { queryOptions } from '@tanstack/react-query';

// The app talks to the backend only through `profileApi`. The preview uses the fake below;
// tests replace it with a backend that answers only when the test says so.

export interface User {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  title: string;
}

export const USERS: User[] = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Boris' },
  { id: 3, name: 'Broken' },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const profileApi = {
  async user(id: number): Promise<User> {
    await delay(500);
    // "Broken" fails every other time, so "Try again" can be seen working in the preview.
    if (id === 3 && Math.random() < 0.5) throw new Error('Server error');
    const user = USERS.find((item) => item.id === id);
    if (!user) throw new Error('User not found');
    return { ...user };
  },

  async posts(userId: number): Promise<Post[]> {
    await delay(700);
    return [
      { id: userId * 10 + 1, title: `Post ${userId}.1` },
      { id: userId * 10 + 2, title: `Post ${userId}.2` },
    ];
  },
};

export const profileQueries = {
  user: (id: number) =>
    queryOptions({ queryKey: ['users', id], queryFn: () => profileApi.user(id), staleTime: 60_000 }),
  posts: (userId: number) =>
    queryOptions({ queryKey: ['users', userId, 'posts'], queryFn: () => profileApi.posts(userId), staleTime: 60_000 }),
};
