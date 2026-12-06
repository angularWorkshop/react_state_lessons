import { useState, type ReactElement } from 'react';

import { DIRECTORY } from '../api/team';
import { TeamPanel } from './team-panel';

export function TeamPage(): ReactElement {
  const [userId, setUserId] = useState<number | null>(null);

  return (
    <>
      <div className="row" role="group" aria-label="Users">
        {DIRECTORY.map((user) => (
          <button key={user.id} type="button" aria-pressed={userId === user.id} onClick={() => setUserId(user.id)}>
            {user.name}
          </button>
        ))}
      </div>
      <TeamPanel userId={userId} />
    </>
  );
}
