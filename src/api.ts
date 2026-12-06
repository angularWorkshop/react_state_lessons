export type User = { id: number; name: string; email: string };

const USERS: Record<number, User> = {
  1: { id: 1, name: 'Ada Lovelace', email: 'ada@example.com' },
  2: { id: 2, name: 'Grace Hopper', email: 'grace@example.com' },
};

// A fake backend: 400–900 ms per request, user 3 does not exist.
// Tests replace api.getUser with their own controllable version.
export const api = {
  getUser(id: number, signal: AbortSignal): Promise<User> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => {
          const user = USERS[id];
          if (user) resolve(user);
          else reject(new Error(`User ${id} not found`));
        },
        400 + Math.random() * 500,
      );
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  },
};
