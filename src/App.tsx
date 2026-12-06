import { useState, type ReactElement } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';

import { makeStore, type AppStore } from './app/store';
import { Dashboard } from './components/dashboard';
import { selectIsSignedIn, signedIn } from './features/auth/auth-slice';
import { INITIAL_TOKENS, installDemoBackend } from './server/account-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

function Screen(): ReactElement {
  const isSignedIn = useSelector(selectIsSignedIn);
  const dispatch = useDispatch();

  if (!isSignedIn) {
    return (
      <section>
        <p>Signed out</p>
        <button type="button" onClick={() => dispatch(signedIn(INITIAL_TOKENS))}>
          Sign in
        </button>
      </section>
    );
  }
  return <Dashboard />;
}

export function App({ store: given }: { store?: AppStore }): ReactElement {
  const [store] = useState(() => given ?? makeStore());

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Account</h1>
        <Screen />
      </main>
    </Provider>
  );
}
