import { Provider } from 'jotai';
import type { ReactElement } from 'react';

import { ProfileForm } from './components/profile-form';

export function App(): ReactElement {
  return (
    <Provider>
      <main className="page">
        <h1>Profile</h1>
        <ProfileForm />
      </main>
    </Provider>
  );
}
