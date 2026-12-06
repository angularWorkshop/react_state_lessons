import { Provider, useAtomValue, useSetAtom } from 'jotai';
import { Suspense, type ReactElement } from 'react';

import { userAtom, userIdAtom } from './atoms';
import { ErrorBoundary } from './components/error-boundary';
import { UserBadge, UserCard, UserPicker, UserStatus } from './components/user-views';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'unknown error';
}

export function UserScreen(): ReactElement {
  const userId = useAtomValue(userIdAtom);
  const refreshUser = useSetAtom(userAtom);

  return (
    <>
      <UserBadge />
      <UserPicker />
      <UserStatus />
      {/* The boundary wraps Suspense: the picker, the badge and the status stay on screen. */}
      <ErrorBoundary
        resetKeys={[userId]}
        fallback={(error, reset) => (
          <div role="alert">
            <p>Could not load user: {errorMessage(error)}</p>
            <button
              type="button"
              onClick={() => {
                // Without a refetch the atom still holds the rejected promise and the card throws again.
                refreshUser();
                reset();
              }}
            >
              Retry
            </button>
          </div>
        )}
      >
        <Suspense fallback={<p>Loading user…</p>}>
          <UserCard />
        </Suspense>
      </ErrorBoundary>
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
