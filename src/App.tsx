import type { ReactElement } from 'react';

import { SignupForm } from './components/signup-form';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Sign up</h1>
      <p className="muted">Try taken@example.com or any address at offline.test.</p>
      <SignupForm />
    </main>
  );
}
