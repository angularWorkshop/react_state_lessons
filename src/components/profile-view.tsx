import { useSuspenseQueries } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { profileQueries } from '../api/profile';

interface ProfileViewProps {
  userId: number;
}

export function ProfileView({ userId }: ProfileViewProps): ReactElement {
  // Two useSuspenseQuery calls in a row would be a waterfall: the first one suspends,
  // and the second request starts only after the first answer. useSuspenseQueries starts both.
  const [{ data: user }, { data: posts }] = useSuspenseQueries({
    queries: [profileQueries.user(userId), profileQueries.posts(userId)],
  });

  // No `isPending` and no `data?.`: with Suspense the data is always there.
  return (
    <article aria-label="Profile">
      <h2>{user.name}</h2>
      <ul aria-label="Posts">
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </article>
  );
}
