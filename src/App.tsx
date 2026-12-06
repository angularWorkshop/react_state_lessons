import { Provider } from 'jotai';
import type { ReactElement } from 'react';

import { UserBadge, UserCard, UserPicker, UserStatus } from './components/user-views';

// TODO: UserCard suspends while loading and throws on errors. Put it behind Suspense
// ("Loading user…") inside ErrorBoundary: the alert says "Could not load user: <message>"
// and has a Retry button. Switching the user must clear the error.
export function UserScreen(): ReactElement {
  return (
    <>
      <UserBadge />
      <UserPicker />
      <UserStatus />
      <UserCard />
    </>
  );
}

export function App(): ReactElement {
  return (
    <Provider>
      <main className="page">
        <h1>Users</h1>
        <UserScreen />
      </main>
    </Provider>
  );
}
