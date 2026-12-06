import { useState, useTransition, type ReactElement } from 'react';

import { USERS } from '../api/profile';
import { ProfileView } from './profile-view';
import { QueryBoundary } from './query-error-boundary';

export function ProfileScreen(): ReactElement {
  const [userId, setUserId] = useState(1);
  const [isSwitching, startTransition] = useTransition();

  return (
    <>
      <div className="row" role="group" aria-label="Users">
        {USERS.map((user) => (
          <button
            key={user.id}
            type="button"
            aria-pressed={userId === user.id}
            // In a transition React keeps the current profile on screen while the next one
            // suspends, instead of replacing it with the Suspense fallback.
            onClick={() => startTransition(() => setUserId(user.id))}
          >
            {user.name}
          </button>
        ))}
        {isSwitching ? <span className="muted">Switching…</span> : null}
      </div>
      <QueryBoundary loading={<p>Loading profile…</p>} resetKeys={[userId]}>
        <ProfileView userId={userId} />
      </QueryBoundary>
    </>
  );
}
