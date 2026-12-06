import { useState, type ReactElement } from 'react';

import { USERS } from '../api/profile';
import { ProfileView } from './profile-view';
import { QueryBoundary } from './query-error-boundary';

// TODO:
//   - switching users replaces the profile with "Loading profile…". Keep the current profile on
//     screen while the next one loads, and show "Switching…" next to the buttons meanwhile;
//   - picking another user after an error should reset the boundary (resetKeys).
export function ProfileScreen(): ReactElement {
  const [userId, setUserId] = useState(1);

  return (
    <>
      <div className="row" role="group" aria-label="Users">
        {USERS.map((user) => (
          <button key={user.id} type="button" aria-pressed={userId === user.id} onClick={() => setUserId(user.id)}>
            {user.name}
          </button>
        ))}
      </div>
      <QueryBoundary loading={<p>Loading profile…</p>}>
        <ProfileView userId={userId} />
      </QueryBoundary>
    </>
  );
}
