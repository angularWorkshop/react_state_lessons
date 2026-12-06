import { useSuspenseQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { profileQueries } from '../api/profile';

interface ProfileViewProps {
  userId: number;
}

// TODO: this works, but the posts are requested only after the user has arrived:
// the first call suspends the component, and the second one is not reached until then.
// Start both requests at once.
export function ProfileView({ userId }: ProfileViewProps): ReactElement {
  const { data: user } = useSuspenseQuery(profileQueries.user(userId));
  const { data: posts } = useSuspenseQuery(profileQueries.posts(userId));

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
