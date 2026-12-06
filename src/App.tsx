import type { ReactElement } from 'react';

import { RegistrationForm } from './components/registration-form';
import { SessionList } from './components/session-list';

// No state here: the form owns its state, so typing never touches the agenda.
export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Conference registration</h1>
      <RegistrationForm />
      <SessionList />
    </main>
  );
}
