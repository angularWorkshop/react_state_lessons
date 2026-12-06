import { useAtom, useAtomValue } from 'jotai';
import type { ReactElement } from 'react';

import { userAtom, userBadgeAtom, userIdAtom, userLoadableAtom } from '../atoms';

export const USER_IDS = [1, 2, 3];

export function UserPicker(): ReactElement {
  const [userId, setUserId] = useAtom(userIdAtom);
  return (
    <div className="row">
      {USER_IDS.map((id) => (
        <button key={id} type="button" aria-pressed={id === userId} onClick={() => setUserId(id)}>
          User {id}
        </button>
      ))}
    </div>
  );
}

// Suspends while the user is loading and throws if the request failed.
export function UserCard(): ReactElement {
  const user = useAtomValue(userAtom);
  return (
    <article>
      <h2>{user.name}</h2>
      <p className="muted">{user.email}</p>
    </article>
  );
}

export function UserStatus(): ReactElement {
  const loadable = useAtomValue(userLoadableAtom);
  if (loadable.state === 'loading') return <p>Status: loading</p>;
  if (loadable.state === 'hasError') {
    const message = loadable.error instanceof Error ? loadable.error.message : 'unknown error';
    return <p className="error">Status: error ({message})</p>;
  }
  return <p>Status: ready</p>;
}

export function UserBadge(): ReactElement {
  const user = useAtomValue(userBadgeAtom);
  return <p data-testid="badge">{user ? `Viewing ${user.name}` : 'No user yet'}</p>;
}
